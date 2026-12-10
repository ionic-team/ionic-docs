module.exports = function (context, options) {
  return {
    name: 'docusaurus-plugin-ionic-component-api',
    async loadContent() {
      const classicPreset = context.siteConfig.presets.find((preset) => preset[0] === '@docusaurus/preset-classic');
      // Finds the plugin options for @docusaurus/plugin-content-docs
      const docsPluginOptions = classicPreset[1].docs;

      const data = [];
      const currentVersion = docsPluginOptions.versions.current;

      /**
       * The API data is authored as full site URLs, so its links carry the
       * baseUrl, for example `[theming](/docs/theming/basics)`. Docusaurus
       * prepends the baseUrl of the locale being built, and the Japanese one
       * is `/docs/ja/`, so the prefix doubles and the link 404s. Dropping it
       * here lets Docusaurus add the right one for whichever locale is
       * building.
       *
       * This has to come from the default locale. `context.baseUrl` and
       * `context.siteConfig.baseUrl` are both overridden to the locale's own
       * baseUrl, so neither one is the prefix the source actually wrote.
       */
      const { baseUrl } = context.i18n.localeConfigs[context.i18n.defaultLocale];
      const dropBaseUrl = (json) => json.replaceAll(`](${baseUrl}`, '](/');

      /**
       * Generates the markdown files for all components in a given version.
       * @param {*} version The version, e.g.: v6
       * @param {*} npmTag The npm tag, e.g.: 6 or next
       * @param {*} lang The language, e.g.: en or ja
       * @param {*} isCurrentVersion Whether or not this is the current version of the docs
       */
      const generateMarkdownForVersion = async (version, npmTag, lang, isCurrentVersion) => {
        const json = await (async () => {
          const data = isCurrentVersion
            ? require(process.cwd() + `/scripts/data/translated-api.json`)
            : await (await fetch(`https://unpkg.com/@ionic/docs@${npmTag}/core.json`)).json();
          // The API data's links carry the `/docs` baseUrl, which doubles once this
          // content is built as a locale of the main site. Drop it and let Docusaurus
          // add the right one.
          return dropBaseUrl(JSON.stringify(data));
        })();
        // const response =
        //   isCurrentVersion && lang === 'ja'
        //     ? await fetch(`https://raw.githubusercontent.com/ionic-jp/ionic-docs/main/scripts/data/translated-api.json`)
        //     : await fetch(`https://unpkg.com/@ionic/docs@${npmTag}/core.json`);
        // const json = dropBaseUrl(await response.text());

        /**
         * Some API data links one component to another relatively, for example
         * `[Picker API docs](../picker)`. Pages are served without a trailing
         * slash, so `../picker` on `api/datetime` resolves outside `api/`.
         * Rewriting it to `./picker` keeps it on the component's page.
         */
        const names = JSON.parse(json).components.map((component) => component.tag.slice(4));
        const componentLink = new RegExp(`\\(\\.\\./(${names.join('|')})/?(#[^)]+)?\\)`, 'g');
        const { components } = JSON.parse(json.replace(componentLink, '(./$1$2)'));

        components.forEach((comp) => {
          const compTag = comp.tag.slice(4);
          const outDir = getDirectoryPath(compTag, version, isCurrentVersion);

          data.push({
            outDir,
            componentTag: compTag,
            version,
            props: renderProperties(comp),
            events: renderEvents(comp),
            methods: renderMethods(comp),
            parts: renderParts(comp),
            customProps: renderCustomProps(comp),
            slots: renderSlots(comp),
          });
        });
      };

      for (const version of options.versions) {
        const npmTag = version.slice(1);

        await generateMarkdownForVersion(version, npmTag, context.i18n.currentLocale, false);
      }

      let npmTag = 'latest';
      if (currentVersion.banner === 'unreleased') {
        npmTag = 'next';
      } else if (currentVersion.path !== undefined) {
        npmTag = currentVersion.path.slice(1);
      }
      // Latest version, from the Ionic dev build in `customFields.ionicDevBuild` when one is set.
      await generateMarkdownForVersion(
        currentVersion.path || currentVersion.label,
        context.siteConfig.customFields.ionicDevBuild || npmTag,
        context.i18n.currentLocale,
        true
      );

      return data;
    },
    async contentLoaded({ content, actions }) {
      const { createData } = actions;
      const promises = [];

      for (const data of content) {
        const basePath = `${data.version}/${data.componentTag}`;
        /**
         * createData will create a file within the generated ./docusaurus
         * directory within the plugin directory.
         */
        promises.push(
          createData(`${basePath}/props.mdx`, data.props),
          createData(`${basePath}/events.mdx`, data.events),
          createData(`${basePath}/methods.mdx`, data.methods),
          createData(`${basePath}/parts.mdx`, data.parts),
          createData(`${basePath}/custom-props.mdx`, data.customProps),
          createData(`${basePath}/slots.mdx`, data.slots)
        );
      }

      await Promise.all(promises);
    },

    configureWebpack(config, isServer, utils) {
      /**
       * Adds a custom import alias to the webpack configuration, so that the markdown files
       * can import the auto-generated markdown files from: @ionic-internal/component-api/{version}/{componentTag}
       */
      return {
        resolve: {
          alias: {
            '@ionic-internal/component-api': `${context.siteDir}/.docusaurus/docusaurus-plugin-ionic-component-api/default`,
          },
        },
      };
    },
  };
};

/**
 * Calculates the path to the directory where the auto-generated markdown files are stored.
 * @param {*} componentTag The tag name of the component, e.g.: ion-button
 * @param {*} version The version of Ionic that the file pertains to, e.g.: v6
 * @param {*} isCurrentVersion Whether the version is the current version of the docs
 * @returns The path to the directory where the auto-generated markdown files are stored.
 */
function getDirectoryPath(componentTag, version, isCurrentVersion) {
  if (isCurrentVersion) {
    return `./docs/api/auto-generated/${componentTag}`;
  }
  return `./versioned_docs/version-${version}/api/auto-generated/${componentTag}`;
}

/**
 * Formats line breaks in a multiline string to be displayed in a table.
 * @param {*} str The string to format
 * @returns The formatted string
 */
function formatMultiline(str) {
  return str.split('\n\n').join('<br /><br />').split('\n').join(' ');
}

/**
 * Kebab-case slug for API identifiers (camelCase props, method names).
 */
function apiIdentifierSlug(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase();
}

/**
 * Heading id for Properties subheadings.
 * Prefixes IDs with `prop-` so they never collide with narrative sections on the same
 * doc page that use headings like "Shape", "Fill", or "Size".
 *
 * Anchors become `#prop-${slug}` rather than `#${slug}`.
 */
function propertyHeadingId(propName) {
  return `prop-${apiIdentifierSlug(propName)}`;
}

/**
 * Heading id for Methods subheadings.
 * Prefixes IDs with `method-` so they never collide with narrative sections on the same
 * doc page that use headings like "Dismiss", "Present", or "Close".
 *
 * Anchors become `#method-${slug}` rather than `#${slug}`.
 */
function methodHeadingId(methodName) {
  return `method-${apiIdentifierSlug(methodName)}`;
}

function formatType(attr, type) {
  if (attr === 'color') {
    /**
     * The `color` attribute has an additional type that we don't want to display.
     * The union type is used to allow intellisense to recommend the color names,
     * while still accepting any string value.
     */
    type = type.replace('string & Record<never, never>', 'string');
  }
  return type.replace(/\|/g, '\uff5c');
}

function renderProperties({ props: properties, docsTags }) {
  if (properties.length === 0) {
    return 'No properties available for this component.';
  }

  // Extract virtual property names from component-level docsTags
  const virtualPropNames = [];
  if (docsTags) {
    docsTags.forEach((tag) => {
      if (tag.name === 'virtualProp') {
        // Check if any property name exists in the virtualProp tag text
        // and add it to the virtualPropNames array
        properties.forEach((prop) => {
          if (tag.text.includes(prop.name)) {
            virtualPropNames.push(prop.name);
          }
        });
      }
    });
  }

  // NOTE: replaces | with U+FF5C since MDX renders \| in tables incorrectly
  return `
${properties
  .map((prop) => {
    const isDeprecated = prop.deprecation !== undefined;
    const isVirtual = virtualPropNames.includes(prop.name);

    let docs = prop.docs;
    if (isVirtual) {
      docs = `${docs}\n\nThis is a [virtual property](/core-concepts/fundamentals#virtual-properties) that is set once during initialization and will not update if you change its value after the initial render.`;
    }
    if (isDeprecated) {
      docs = `${docs}\n\n**_Deprecated_** — ${prop.deprecation}`;
    }

    return `
### ${prop.name} ${isDeprecated ? '(deprecated)' : ''} {/* #${propertyHeadingId(prop.name)} */}

| | |
| --- | --- |
| **Description** | ${formatMultiline(docs)} |
| **Attribute** | \`${prop.attr}\` |
| **Type** | \`${formatType(prop.attr, prop.type)}\` |
| **Default** | \`${prop.default}\` |

`;
  })
  .join('\n')}`;
}

function renderEvents({ events }) {
  if (events.length === 0) {
    return 'No events available for this component.';
  }

  return `
| Name | Description | Bubbles |
| --- | --- | --- |
${events
  .map((event) => {
    const isDeprecated = event.deprecation !== undefined;
    const docs = isDeprecated ? `${event.docs}\n\n**_Deprecated_** — ${event.deprecation}` : event.docs;
    return `| \`${event.event}\` ${isDeprecated ? '**(deprecated)**' : ''} | ${formatMultiline(docs)} | \`${
      event.bubbles
    }\` |`;
  })
  .join('\n')}`;
}

/**
 * Formats method parameters for the optional Parameters row of each method table
 * @param {*} paramsArr Array of method parameters
 * @returns formatted parameters for methods table
 */
function renderParameters(paramsArr) {
  if (!paramsArr.some((param) => param.docs)) {
    return '';
  }

  const documentedParams = paramsArr.filter((param) => param.docs);
  const formattedParams = documentedParams
    .map((param) => {
      return `**${param.name}**: ${formatMultiline(param.docs)}`;
    })
    .join('<br/>');
  return `| **Parameters** | ${formattedParams} |`;
}

function renderMethods({ methods }) {
  if (methods.length === 0) {
    return 'No public methods available for this component.';
  }

  // NOTE: replaces | with U+FF5C since MDX renders \| in tables incorrectly
  return `
${methods
  .map(
    (method) => `
### ${method.name} {/* #${methodHeadingId(method.name)} */}

| | |
| --- | --- |
| **Description** | ${formatMultiline(method.docs)} |
| **Signature** | \`${method.signature.replace(/\|/g, '\uff5c')}\` |
${method.parameters.length !== 0 ? renderParameters(method.parameters) : ''}
`
  )
  .join('\n')}

`;
}

function renderParts({ parts }) {
  if (parts.length === 0) {
    return 'No CSS shadow parts available for this component.';
  }

  return `
| Name | Description |
| --- | --- |
${parts.map((prop) => `| \`${prop.name}\` | ${formatMultiline(prop.docs)} |`).join('\n')}

`;
}

function renderCustomProps({ styles: customProps }) {
  const iosProps = customProps.filter((prop) => prop.mode === 'ios');
  const mdProps = customProps.filter((prop) => prop.mode === 'md');

  const renderTable = (props) => {
    if (props.length === 0) {
      return 'No CSS custom properties available for this component.';
    }

    return `
    | Name | Description |
  | --- | --- |
  ${props.map((prop) => `| \`${prop.name}\` | ${formatMultiline(prop.docs)} |`).join('\n')}
  `;
  };

  if (iosProps.length > 0 || mdProps.length > 0) {
    // If the component has mode-specific custom props, render them in tabs for iOS and MD
    return `
import Tabs from '@theme/Tabs';

import TabItem from '@theme/TabItem';

\`\`\`\`mdx-code-block
<Tabs
  groupId="mode"
  defaultValue="ios"
  values={[
    { value: 'ios', label: 'iOS' },
    { value: 'md', label: 'MD' },
  ]
}>
<TabItem value="ios">

${renderTable(iosProps)}

</TabItem>

<TabItem value="md">

${renderTable(mdProps)}

</TabItem>
</Tabs>

\`\`\`\`

`;
  }
  // Otherwise render the custom props without the tabs for iOS and MD
  return renderTable(customProps);
}

function renderSlots({ slots }) {
  if (slots.length === 0) {
    return 'No slots available for this component.';
  }

  return `
| Name | Description |
| --- | --- |
${slots
  .map((slot) => {
    const slotName = slot.name?.trim();
    const displayedSlotName = slotName ? `\`${slotName}\`` : '';
    return `| ${displayedSlotName} | ${formatMultiline(slot.docs)} |`;
  })
  .join('\n')}
`;
}
