//Contains all of the definitions used in the app
import { Stripe } from "stripe";
import { SubmitHandler, FieldValues } from "react-hook-form";
import { JSX } from "react";
import { NextResponse } from "next/server";

export type BookAndChapters = {
	text: string;
	chapters: number;
	value: string;
};

export type BibleVersions = {
	value: string;
	text: string;
};

export type BooksProps = {
	books: SelectFields[];
	changeHandler: (value: string) => void;
	sectionTitle: string;
	optionsID: string;
	placeholder: string;
	selectedValue: string;
};

export type VersionsProps = {
	versions: BibleVersions[];
	sectionTitle: string;
	optionsID: string;
	changeHandler: (value: string) => void;
};

export type SelectFields = {
	value: string;
	text: string;
};

export type OptionsProps = {
	changeHandler: (value: string) => void;
	sectionTitle: string;
	options: SelectFields[];
	optionsID: string;
	placeholderText: string;
	selectedValue: string;
};

export type BibleFormData = {
	version: string;
	book: string;
	chapter: string;
	startVerse: string;
	endVerse: string;
};

export type BibleFormProps = {
	submitHandler: SubmitHandler<FieldValues>;
	updateNeededChapter: (data: Verses[]) => void;
	updateBookName: (bookName: string) => void;
};

export type Verses = {
	book: string;
	chapter: string;
	verse: string;
	text: string;
};

export type ChapterResponse = {
	data: Verses[];
};

export type LLMReqObject = {
	heading: string;
	output: string;
	isEdited: boolean;
};

export type LoginForm = {
	email: string;
	password: string;
};

export interface APIResponse {
	status: number;
	message: string;
}

export interface APIDataResponse<K> extends APIResponse {
	data: K;
}

export type UserData = {
	email: string;
	id: string;
};

export type AlertProps = {
	isOpen: boolean;
	openHandler: (isOpen: boolean) => void;
	closeHandler: () => void;
	title: string;
	description: string;
	confirmInProcess?: boolean;
	confirmText?: string | JSX.Element;
	cancelText?: string;
	cancelHandler: () => void;
	confirmHandler: () => void;
};

export type LoginFormProps = {
	responseHandler: (statusCode: number | null) => void;
	alertMessageHandler: (message: string) => void;
	alertTitleHandler: (title: string) => void;
};

export type SaveSermonData = {
	bibleData: BibleFormData;
	LLMOutput: LLMReqObject[];
};

export type ChatThread = {
	id?: number;
	thread_slug: string;
	date_created?: string;
	last_modified?: string;
	thread_name: string;
	bible_version: string;
	book: string;
	chapter: string;
	start_verse: string;
	end_verse: string;
	llm_notes: LLMReqObject[];
	user_notes: string;
	user_id: string;
};

export type UserRoles = {
	id: number;
	user_id: string;
	super_admin: boolean;
	standard_tier: boolean;
	premiere_tier: boolean;
	free_tier: boolean;
	email_address: string;
};

export type SubscriptionData = {
	priceTitle: string;
	details: string[];
	value: string;
};

export type LocationObject = {
	code: string;
	name: string;
};

export type SubscribeFormSchema = {
	email: string;
	subscription?: string;
	password?: string;
};

export type ProductResponse = {
	status: number;
	data?: (Stripe.Price & { product: Stripe.Product })[];
	errorMessage?: string;
};

export type SubscriptionResponse =
	| {
			status: number;
			data: Stripe.Response<Stripe.ApiList<Stripe.Subscription>>;
			message?: undefined;
	  }
	| {
			status: number;
			message: string;
			data?: undefined;
	  };

export type UserSubscriptionResponse = {
	status: number;
	message: string;
	data: Stripe.Subscription[] | null;
};

export type APIResult<T> =
	| {
			status: 200;
			data: T;
			success: true;
	  }
	| {
			status: number;
			message: string;
			success: false;
	  };

export type ChargesNextResponse =
	| NextResponse<{
			status: 200;
			success: true;
			billingDetails: APIResult<ChargeData>;
	  }>
	| NextResponse<{
			status: number;
			success: false;
			message: string;
	  }>;

export type ChargeData = {
	has_more: boolean;
	next_page: string | null;
	data: Stripe.Charge[];
};

export type ChargesResponse =
	| {
			status: 200;
			success: true;
			billingDetails: APIResult<ChargeData>;
	  }
	| {
			status: number;
			success: false;
			message: string;
	  };

export type StripeSessionData = {
	customerSessionClientSecret: string;
	clientSecret: string;
};

/**
 * BIBLE API Definitions
 */

export interface BibleResponse<T> {
	data: T
}

export interface Bible {
	id: string;
	dblId: string;
	relatedDbl: string | null;
	name: string;
	nameLocal: string;
	abbreviation: string;
	abbreviationLocal: string;
	description: string | null;
	descriptionLocal: string | null;
	language: BibleLanguage;
	countries: BibleCountry[];
	type: "text" | "audio";
	updatedAt: string;
	audioBibles: BibleAudio[];
}

export interface BibleLanguage {
	id: string;
	name: string;
	nameLocal: string;
	script: string;
	scriptDirection: "LTR" | "RTL";
}

export interface BibleCountry {
	id: string;
	name: string;
	nameLocal: string;
}

export interface BibleAudio {
	id: string;
	name?: string;
	[key: string]: unknown;
}

export interface BooksObject {
	id: string;
	bibleId: string;
	abbreviation: string;
	name: string;
	nameLong: string;
}

export interface BibleAPIDataResponse<T> {
	data: T[];
}

export interface BookChapters {
	bibleId: string;
	bookId: string;
	id: string;
	number: "intro"
	position: 0
}

export interface BooksWithChapters {
	abbreviation: string;
	bibleId: string;
	chapters: BookChapters[];
	id: string;
	name: string;
	nameLong: string;
}

export interface BibleChapterObject {
	data: {
		id: string;
		bibleId: string;
		number: string;
		bookId: string;
		content: string;
		reference: string;
		verseCount: number;
		next: {
			id: string;
			bookId: string;
			number: string;
		};
		previous: {
			id: string;
			bookId: string;
			number: string;
		};
		copyright: string;
	}, 
	meta: {
		fumsToken: string;
	}
}

export interface VersesObject {
	id: string;
	orgId: string;
	bibleId: string;
	bookId: string;
	chapterId: string;
	reference: string;
}

export interface BiblePassage {
	id: string;
	orgId: string;
	bibleId: string;
	bookId: string;
	chapterIds: string[];
	reference: string;
	content: string;
	verseCount: number;
	copyright: string;
}

export interface BiblePassageWithMeta {
	data: BiblePassage;
	meta: {
		fumsToken: string;
	}
}

export interface SingleBibleVersion {
	id: string,
    dblId: string,
    abbreviation: string,
    abbreviationLocal: string,
    copyright: string,
    language: {
      id: string,
      name: string,
      nameLocal: string,
      script: string,
      scriptDirection: "LTR" | "RTL"
    },
    countries: [
      {
        id: string,
        name: string,
        nameLocal: string
      }
    ],
    name: string,
    nameLocal: string,
    description: string,
    descriptionLocal: string,
    info: string,
    type: Text,
    updatedAt: string,
    relatedDbl: string,
    audioBibles: [
      {
        id: string,
        name: string,
        nameLocal: string,
        description: string,
        descriptionLocal: string
      }
    ]
  }
