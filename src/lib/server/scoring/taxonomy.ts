export type SkillCategory =
	| "language"
	| "frontend"
	| "backend"
	| "data"
	| "cloud"
	| "tools"
	| "practice"
	| "business";

export type Skill = {
	id: string;
	label: string;
	category: SkillCategory;
	aliases: readonly string[];
};

const s = (
	id: string,
	label: string,
	category: SkillCategory,
	...aliases: string[]
): Skill => ({ id, label, category, aliases: [label, ...aliases] });

// Starter taxonomy (IT first). Extend toward ~300 skills; every change needs a test.
export const SKILLS: readonly Skill[] = [
	s("javascript", "JavaScript", "language", "js", "ecmascript"),
	s("typescript", "TypeScript", "language", "ts"),
	s("python", "Python", "language"),
	s("java", "Java", "language"),
	s("csharp", "C#", "language", "c sharp"),
	s("cpp", "C++", "language"),
	s("php", "PHP", "language"),
	s("golang", "Go", "language", "golang"),
	s("kotlin", "Kotlin", "language"),
	s("swift", "Swift", "language"),
	s("sql", "SQL", "data"),
	s("html", "HTML", "frontend", "html5"),
	s("css", "CSS", "frontend", "css3"),
	s("tailwind", "Tailwind CSS", "frontend", "tailwind"),
	s("react", "React", "frontend", "react.js", "reactjs"),
	s("nextjs", "Next.js", "frontend", "nextjs"),
	s("vue", "Vue", "frontend", "vue.js", "vuejs"),
	s("angular", "Angular", "frontend", "angularjs"),
	s("svelte", "Svelte", "frontend", "sveltekit"),
	s("nodejs", "Node.js", "backend", "nodejs", "node js"),
	s("express", "Express", "backend", "express.js", "expressjs"),
	s("nestjs", "NestJS", "backend", "nest.js"),
	s("django", "Django", "backend"),
	s("flask", "Flask", "backend"),
	s("fastapi", "FastAPI", "backend"),
	s("laravel", "Laravel", "backend"),
	s("spring", "Spring Boot", "backend", "spring"),
	s("dotnet", ".NET", "backend", "asp.net", "dotnet", ".net core"),
	s("rest", "REST API", "backend", "restful", "rest apis", "restful api"),
	s("graphql", "GraphQL", "backend"),
	s("postgres", "PostgreSQL", "data", "postgres"),
	s("mysql", "MySQL", "data"),
	s("mongodb", "MongoDB", "data", "mongo"),
	s("redis", "Redis", "data"),
	s("excel", "Microsoft Excel", "tools", "excel", "ms excel"),
	s("powerbi", "Power BI", "data", "powerbi"),
	s("tableau", "Tableau", "data"),
	s("pandas", "Pandas", "data"),
	s("ml", "Machine Learning", "data", "ml"),
	s("aws", "AWS", "cloud", "amazon web services"),
	s("azure", "Azure", "cloud"),
	s("gcp", "Google Cloud", "cloud", "gcp"),
	s("docker", "Docker", "cloud"),
	s("kubernetes", "Kubernetes", "cloud", "k8s"),
	s("linux", "Linux", "tools"),
	s("git", "Git", "tools", "github", "gitlab"),
	s("cicd", "CI/CD", "practice", "ci cd", "github actions", "jenkins"),
	s(
		"testing",
		"Automated Testing",
		"practice",
		"unit testing",
		"jest",
		"vitest",
		"pytest",
		"selenium",
		"playwright",
	),
	s("agile", "Agile", "practice", "scrum"),
	s("figma", "Figma", "tools"),
	s("jira", "Jira", "tools"),
	s("seo", "SEO", "business", "search engine optimization"),
	s("digital-marketing", "Digital Marketing", "business"),
	s("accounting", "Accounting", "business", "bookkeeping"),
	s(
		"supply-chain",
		"Supply Chain",
		"business",
		"supply chain management",
		"procurement",
	),
	s("communication", "Communication", "business", "communication skills"),
	s("project-management", "Project Management", "business", "pmp"),
];
