import { readFile, writeFile } from "node:fs/promises";

const username = "ThomasTrindade";
const readmePath = new URL("../README.md", import.meta.url);
const startMarker = "<!-- projetos-recentes:start -->";
const endMarker = "<!-- projetos-recentes:end -->";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "ThomasTrindade-profile-readme",
};

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (token) {
  headers.Authorization = `Bearer ${token}`;
}

const response = await fetch(
  `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`,
  { headers },
);

if (!response.ok) {
  throw new Error(`GitHub API respondeu ${response.status}`);
}

const repos = (await response.json())
  .filter((repo) => !repo.fork && repo.name !== username)
  .slice(0, 6);

const updatedAt = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
}).format(new Date());

const rows = repos.map((repo) => {
  const description = repo.description?.trim() || "Sem descrição ainda.";
  const language = repo.language || "—";
  return `| [${repo.name}](${repo.html_url}) | ${description} | ${language} |`;
});

const section = [
  startMarker,
  `Atualizado automaticamente em ${updatedAt} (horário de Brasília).`,
  "",
  "| Repositório | Descrição | Linguagem |",
  "| --- | --- | --- |",
  ...rows,
  endMarker,
].join("\n");

const readme = await readFile(readmePath, "utf8");
const start = readme.indexOf(startMarker);
const end = readme.indexOf(endMarker);

if (start === -1 || end === -1 || end < start) {
  throw new Error("Marcadores da seção de projetos recentes não foram encontrados no README.");
}

const nextReadme = `${readme.slice(0, start)}${section}${readme.slice(end + endMarker.length)}`;
await writeFile(readmePath, nextReadme);
