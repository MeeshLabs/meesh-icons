// scripts/generatePage.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const componentsDir = path.resolve(__dirname, "../src/components");
const outputFilePath = path.resolve(__dirname, "../src/App.vue");

function toPascalCase(name) {
  return name
    .replace(/\.vue$/, "")
    .replace(/(^\w|-\w)/g, (match) => match.replace("-", "").toUpperCase());
}

async function generateIconPage() {
  try {
    const files = fs.readdirSync(componentsDir).filter((file) => file.endsWith(".vue"));

    const iconObjects = files.map((file) => {
      const rawName = file.replace(/\.vue$/, "");
      const componentName = toPascalCase(rawName);
      const importName = componentName + "Icon";
      return { rawName, componentName, importName };
    });

    const imports = iconObjects
      .map(({ rawName, importName }) => `import ${importName} from './components/${rawName}.vue';`)
      .join("\n");

    const iconList = `[${iconObjects
      .map(({ componentName, importName }) => `{ name: '${componentName}', component: ${importName} }`)
      .join(",\n  ")}]`;

    const pageContent = `<script setup lang="ts">
import { ref, computed } from 'vue';
${imports}

const search = ref('');
const copied = ref<string | null>(null);
const icons = ${iconList};

const filteredIcons = computed(() => {
  return icons.filter(icon => icon.name.toLowerCase().includes(search.value.toLowerCase()));
});

function copyIconUsage(name: string) {
  const usage = \`<\${name}Icon />\`;
  navigator.clipboard.writeText(usage);
  copied.value = name;
  setTimeout(() => {
    if (copied.value === name) copied.value = null;
  }, 1500);
}
</script>

<template>
  <div class="container">
    <input v-model="search" class="search" type="text" placeholder="Search icons..." />

    <div class="grid">
      <div 
        v-for="icon in filteredIcons" 
        :key="icon.name" 
        class="icon-wrapper" 
        @click="copyIconUsage(icon.name)"
        title="Click to copy <{{ icon.name }}Icon />"
      >
        <component :is="icon.component" class="logo" />
        <p class="icon-name">
          <span v-if="copied === icon.name">✔ Copied!</span>
          <span v-else>{{ icon.name }}</span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  padding: 2rem;
  font-family: sans-serif;
}

.search {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1.125rem;
  border: 1px solid #ccc;
  border-radius: 0.5rem;
  margin-bottom: 2rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1.5rem;
}

.icon-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;
  text-align: center;
}
.icon-wrapper:hover {
  transform: scale(1.05);
}

.logo {
  height: 4em;
  width: 4em;
  color: black;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}

.icon-name {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  word-break: break-word;
  color: #333;
}
</style>
`;

    fs.writeFileSync(outputFilePath, pageContent, "utf8");
    console.log("✅ App.vue generated: icons show real name, and copy as <NameIcon />.");
  } catch (error) {
    console.error("❌ Failed to generate App.vue:", error);
  }
}

generateIconPage();
