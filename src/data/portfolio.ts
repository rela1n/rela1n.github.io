interface ReadingLink {
	title: string;
	credit: string;
	href: string;
}

// The CV path is relative to public/.
export const portfolio = {
	name: 'Nuutti Pikkarainen',
	linkedIn: 'https://www.linkedin.com/in/nuutti-pikkarainen/',
	cv: '',
};

export const press: ReadingLink[] = [
	{
		title: 'Engineering students built a working supercomputer in six weeks',
		credit: 'Satakunnan Kansa',
		href: 'https://www.satakunnankansa.fi/satakunta/art-2000012341284.html',
	},
	{
		title: 'Student-built mini-satellite launched toward the skies in Pori',
		credit: 'Satakunnan Kansa',
		href: 'https://www.satakunnankansa.fi/satakunta/art-2000012096405.html',
	},
];
export const publications: ReadingLink[] = [];
