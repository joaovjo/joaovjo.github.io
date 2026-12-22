declare module "bun" {
	interface MarkdownHtmlOptions {
		tables?: boolean;
		strikethrough?: boolean;
		tasklists?: boolean;
		autolinks?:
			| boolean
			| {
					url?: boolean;
					www?: boolean;
					email?: boolean;
			  };
		hardSoftBreaks?: boolean;
		wikiLinks?: boolean;
		underline?: boolean;
		latexMath?: boolean;
		collapseWhitespace?: boolean;
		permissiveAtxHeaders?: boolean;
		noIndentedCodeBlocks?: boolean;
		noHtmlBlocks?: boolean;
		noHtmlSpans?: boolean;
		tagFilter?: boolean;
		headings?:
			| boolean
			| {
					ids?: boolean;
					autolink?: boolean;
			  };
	}

	namespace markdown {
		function html(markdown: string, options?: MarkdownHtmlOptions): string;
	}
}
