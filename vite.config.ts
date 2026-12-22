import { readFile } from 'node:fs/promises'
import { defineConfig, type Plugin } from 'vite'
import ts from 'typescript'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

function workbookCatalog(): Plugin {
  return {
    name: 'workbook-catalog',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.endsWith('?catalog')) return
      const resolved = await this.resolve(`${source.slice(0, -8)}.ts`, importer, { skipSelf: true })
      if (resolved) return `${resolved.id}?catalog`
    },
    async load(id) {
      if (!id.endsWith('?catalog')) return
      const file = id.slice(0, -8)
      this.addWatchFile(file)
      const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true)
      const catalog: Record<string, string>[] = []
      // Extract only metadata so question bodies never enter the initial bundle.
      function visit(node: ts.Node) {
        if (ts.isObjectLiteralExpression(node)) {
          const fields: Record<string, string> = {}
          for (const property of node.properties) {
            if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && ts.isStringLiteral(property.initializer)) {
              fields[property.name.text] = property.initializer.text
            }
          }
          if (fields.id && fields.subject && fields.chapter && fields.type && fields.difficulty) {
            catalog.push(Object.fromEntries(['id', 'subject', 'chapter', 'type', 'difficulty'].map(key => [key, fields[key]])))
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
      return `export default ${JSON.stringify(catalog)}`
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [workbookCatalog(), vue(), tailwindcss()],
})
