import type { MarkdownInstance } from 'astro';

interface Project {
	title: string;
	summary: string;
	featured?: boolean;
	sample?: boolean;
}

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

const files = import.meta.glob<MarkdownInstance<Project>>('../content/projects/*.md', { eager: true });
const entries = Object.entries(files).map(([path, { frontmatter, rawContent, Content }]) => {
	const slug = path.slice(path.lastIndexOf('/') + 1, -3);
	return {
		...frontmatter,
		slug,
		id: `project-${encodeURIComponent(slug)}`,
		hasReport: rawContent().trim().length > 0,
		Content,
	};
});

const realProjects = entries.filter((project) => !project.sample);
export const showingSamples = realProjects.length === 0 && entries.length > 0;
export const projects = (showingSamples ? entries : realProjects).sort(
	(a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
);
