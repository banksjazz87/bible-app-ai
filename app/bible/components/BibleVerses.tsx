"use client";
import { JSX } from "react";
import DOMPurify from "dompurify";

type BibleVersesProps = {
	passageContent: string;
};

export default function BibleVerses({ passageContent }: BibleVersesProps): JSX.Element {
	const cleanPassageContent = DOMPurify.sanitize(passageContent);

	return (
		<div className="bible_html_content" dangerouslySetInnerHTML={{__html: cleanPassageContent}}>
			
		</div>
	);
}
