"use client";

import { useState, useEffect, JSX, useEffectEvent, useRef } from "react";
import Books from "@/app/bible/components/Books";
import { useSearchParams } from "next/navigation";
import Options from "@/app/ui/Options";
import { SelectFields, BibleFormData, ChapterResponse, BibleFormProps, Bible, BibleAPIDataResponse, BooksObject, BookAndChapters, BibleChapterObject, VersesObject, BiblePassageWithMeta } from "@/lib/definitions";
import { BooksOfTheBible, EnglishBibleVersions, DefaultBibleFormData, BibleVersions } from "@/lib/bible/bibleData";
import { Form } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { getChapters, retrieveBibleChapter, convertVerseDataToOptions, getSelectTextValue, getBibles, getBooks, fetchSelectedPassage, fetchBibleVersionById, getLastFromParam, getBookFullName } from "@/lib/bible/bibleMethods";
import { getUserData } from "@/lib/store/features/account/loginSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { C } from "react-svg-credit-card-payment-icons/index-DkLv_pZ3";

export default function BibleForm({ updateNeededChapter, submitHandler, updateBookName }: BibleFormProps): JSX.Element {
	const searchParams = useSearchParams();
	const form = useForm();
	const loggedInDetails = useAppSelector(getUserData);
	const formRef = useRef<HTMLFormElement | null>(null);

	//Use state definitions
	const [bibleForm, setBibleForm] = useState<BibleFormData>(DefaultBibleFormData);
	const [bibleVersions, setBibleVersions] = useState<SelectFields[]>([{ value: "1", text: "1" }]);
	const [books, setBooks] = useState<SelectFields[]>([{ value: "1", text: "1" }]);
	const [viableChapters, setViableChapters] = useState<SelectFields[]>([{ value: "1", text: "1" }]);
	const [verses, setVerses] = useState<SelectFields[]>([{ text: "1", value: "1" }]);
	const [startVerse, setStartVerse] = useState<number>(0);
	const [initLoadComplete, setInitLoadComplete] = useState<boolean>(false);

	//Update the viable chapters when the testament or book update.
	// useEffect((): void => {
	// 	const book = bibleForm.book.toLowerCase();
	// 	if (book.length > 0) {
	// 		getChapters(BooksOfTheBible, book, setViableChapters);
	// 	}
	// }, [bibleForm.book]);

	const fetchBibleVersions = useEffectEvent(async (): Promise<void> => {
		const bibleList = await getBibles();
		getBibles()
			.then((data) => {
				if (!data) return;
				const selectBibles = BibleVersions;
				if (bibleList) {
					const list: SelectFields[] = [{ value: "", text: "" }];
					const keys: string[] = [];
					const currentVersion = searchParams.get("version");
					data.data.forEach((x: Bible) => {
						if (selectBibles.indexOf(x.abbreviation) > -1 && keys.indexOf(x.abbreviation) === -1) {
							list.push({
								value: x.id,
								text: x.name,
							});
							keys.push(x.abbreviation);
						}

						if (currentVersion && currentVersion === x.id) {
							// selectChangeHandler("version", x.id);
							setBibleForm({ ...bibleForm, version: x.id });
						}
					});
					list.shift();
					setBibleVersions(list);
				}
			})
			.catch((e: unknown) => console.error(`The following error occurred in fetching the bible versions: ${e instanceof Error && e.message}`))
			.finally(() => {
				return
			});
	});

	const fetchVerses = (version: string, book: string, chapter: string): void => {
		retrieveBibleChapter(version, book, chapter)
			.then((data: VersesObject[] | undefined): void => {
				if (!data) return;

				// const verseCount = data.data.verseCount;
				// const verseOptions = [];
				// for (let i = 0; i < verseCount; i++) {
				// 	const value = i + 1;
				// 	verseOptions[i] = {
				// 		value: value.toString(),
				// 		text: value.toString(),
				// 	};
				// }

				const verseOptions: SelectFields[] = data.map((x: VersesObject, y: number) => {
					const count = y + 1;
					return {
						value: x.id,
						text: count.toString()
					}
				});
				console.log("Verse data here: ", data);
				setVerses(verseOptions);
			})
			.catch((e: unknown) => console.warn("The following error occurred while updating the verse data ", e))
			.finally(() => {
				return;
			});
	};

	const fetchBooks = (bibleVersion: string): void => {
		getBooks(bibleVersion)
			.then((data: BibleAPIDataResponse<BooksObject> | undefined) => {
				if (!data) {
					console.warn("Unable to retrieve the book data.");
					return;
				}
				const booksData: SelectFields[] = data.data.map((x: BooksObject) => {
					return {
						value: x.id,
						text: x.name,
					};
				});

				setBooks(booksData);
			})
			.catch((e: unknown) => console.warn(`Error accessing the book information: ${e instanceof Error && e.message}`))
			.finally(() => {
				return;
			});
	};

	const fetchChapters = (bibleID: string, bookID: string): void => {
		console.log('Fetch chapters is running.');
		console.log('Init bookID ', bookID);
		console.log('Init bibleID ', bibleID);
		
		getChapters(bibleID, bookID).then((data: BibleAPIDataResponse<BibleChapterObject> | undefined) => {
				if (!data) {
					console.warn("Unable to retrieve the chapter data.");
					return;
				}
			console.log('Success', data.data);
				const chapterData: SelectFields[] = data.data.map((x: BibleChapterObject) => {
					return {
						value: x.id,
						text: x.number,
					};
				});

				console.log("Chapter data: ", chapterData);

				// setViableChapters(chapterData);
			})
			.catch((e: unknown) => console.warn(`Error accessing the chapter data: ${e instanceof Error && e.message}`))
			.finally(() => {
				return;
			});
	};

	const returnSearchParamValues = (key: string): string => {
		if (searchParams.has(key)) {
			return searchParams.get(key) as string;
		} else {
			return "";
		}
	};

	const updateBibleData = useEffectEvent((): void => {
		setBibleForm({
			...bibleForm,
			version: returnSearchParamValues("version"),
			book: returnSearchParamValues("book"),
			// chapter: getLastFromParam(returnSearchParamValues("chapter")),
			// startVerse: getLastFromParam(returnSearchParamValues("startVerse")),
			// endVerse: getLastFromParam(returnSearchParamValues("endVerse")),
			chapter: returnSearchParamValues("chapter"),
			startVerse: returnSearchParamValues("startVerse"),
			endVerse: returnSearchParamValues("endVerse"),
		});
	});

	//Change handler for our select elements
	const selectChangeHandler = (key: string, value: string): void => {
		setBibleForm({
			...bibleForm,
			[key as keyof BibleFormData]: value,
		});
	};

	const getDisplayedValue = (data: SelectFields[], keyValue: string) => {
		const filter = data.filter((x: SelectFields) => {
			if (x.value === keyValue) {
				return x;
			}
		});
		if (filter.length === 0) {
			return 0;
		} else {
			return filter[0].text;
		}
	};

	const completeInitLoad = useEffectEvent(() => setInitLoadComplete(true));
	const resetInitLoad = useEffectEvent((): void => setInitLoadComplete(false));

	//Only fires if all data is present within the URL based on the URL.
	useEffect((): void => {

		fetchBibleVersions();

		const book = returnSearchParamValues("book");
		const version = returnSearchParamValues("version");
		const chapter = returnSearchParamValues("chapter");
		const startVerse = returnSearchParamValues("startVerse");
		const endVerse = returnSearchParamValues("endVerse");

		let allDataPresent = true;
		const params = [book, version, chapter, startVerse, endVerse];

		for (let i = 0; i < params.length; i++) {
			if (params[i].length === 0) {
				allDataPresent = false;
				return;
			}
		}

		if (allDataPresent && formRef.current) {

			console.log('Fire init load ', chapter);
			updateBibleData();
			fetchBibleVersionById(version);
			fetchBooks(version);
			fetchChapters(version, book);
			fetchVerses(version, book, chapter);
			formRef.current.requestSubmit();
		} 

		completeInitLoad();
	}, []);

	useEffect((): void => {
		if (!initLoadComplete) return;

		//Loop over form data to verify all fields are present
		let allDataPresent = true;
		Object.values(bibleForm).forEach((value: string) => {
			if (value.length === 0) {
				allDataPresent = false;
			}
		});

		if (!allDataPresent) return;

		console.log('SECONDARY Load ', bibleForm.chapter);


		fetchBibleVersionById(bibleForm.version);
		fetchBooks(bibleForm.version);
		fetchChapters(bibleForm.version, bibleForm.book);
		fetchVerses(bibleForm.version, bibleForm.book, bibleForm.chapter);

		// const book = returnSearchParamValues("book");
		const book = bibleForm.book;
		const selectedBook = getBookFullName(books, book);
		updateBookName(selectedBook ? selectedBook : book);
		fetchChapters(bibleForm.version, bibleForm.book);

		resetInitLoad();
	}, [bibleForm, initLoadComplete]);

	//Retrieve the selected chapter, we're getting the full chapter to determine the verses that can be selected.
	useEffect((): void => {
		const allDataPresent = bibleForm.chapter.length > 0 && bibleForm.book.length > 0 && bibleForm.version.length > 0;
		if (allDataPresent) {
			fetchBibleVersionById(bibleForm.version);
			fetchBooks(bibleForm.version);
			fetchChapters(bibleForm.version, bibleForm.book);
			fetchVerses(bibleForm.version, bibleForm.book, bibleForm.chapter);
		}
	}, [bibleForm.chapter]);

	useEffect(() => {
		if (books.length > 1) {
			// const book = returnSearchParamValues("book");

			const book = bibleForm.book;
			const selectedBook = getBookFullName(books, book);
			updateBookName(selectedBook ? selectedBook : book);
		}

		if (bibleForm.version.length > 0 && bibleForm.book.length > 0) {
			console.log('Bible version: ', bibleForm.version);
			console.log('Bible book selected: ', bibleForm.book);
			fetchChapters(bibleForm.version, bibleForm.book);
		}
	}, [bibleForm.book])

	return (
		<div className="border-slate-800 border rounded-md p-5">
			<Form {...form}>
				<form
					id="bible-form"
					ref={formRef}
					onSubmit={form.handleSubmit(submitHandler)}
				>
					<div className="flex flex-col gap-4">
						<p>{`Max requests: ${loggedInDetails.maxRequests}`}</p>
						<h2 className="font-bold text-xl">Select your options:</h2>
						<Options
							options={bibleVersions}
							sectionTitle="Select a Bible Version"
							optionsID="version"
							changeHandler={(value: string): void => {
								selectChangeHandler("version", value);
								fetchBooks(value);
							}}
							placeholderText="Select a Bible Version"
							selectedValue={getSelectTextValue("version", bibleVersions, returnSearchParamValues)}
						/>

						{/* <Books
							books={books}
							changeHandler={(value: string): void => selectChangeHandler("book", value)}
							sectionTitle="Book"
							optionsID="book"
							placeholder="Book"
							selectedValue={getSelectTextValue("book", BooksOfTheBible, returnSearchParamValues)}
						/> */}

						<Options
							changeHandler={(value: string): void => selectChangeHandler("book", value)}
							sectionTitle="Book"
							options={books}
							optionsID="book"
							placeholderText="Book"
							selectedValue={getSelectTextValue("book", books, returnSearchParamValues)}
						/>

						<Options
							changeHandler={(value: string): void => selectChangeHandler("chapter", value)}
							sectionTitle="Select Chapter"
							options={viableChapters}
							optionsID="chapter"
							placeholderText="Select Chapter"
							// selectedValue={getSelectTextValue("chapter", viableChapters, returnSearchParamValues)}
							selectedValue={returnSearchParamValues('chapter')}
						/>

						<Options
							changeHandler={(value: string): void => {
								selectChangeHandler("startVerse", value);
								setStartVerse(Number(getDisplayedValue(verses, value)));
								console.log("VAlue here for verse ", value);
							}}
							sectionTitle="Starting Verse"
							options={verses}
							optionsID="startVerse"
							placeholderText="Select Starting Verse"
							selectedValue={getLastFromParam(returnSearchParamValues("startVerse"))}
						/>

						<Options
							changeHandler={(value: string): void => selectChangeHandler("endVerse", value)}
							sectionTitle="Ending Verse"
							options={verses.slice(Number(startVerse) - 1)}
							optionsID="endVerse"
							placeholderText="Select Ending Verse"
							selectedValue={getLastFromParam(returnSearchParamValues("endVerse"))}
						/>
					</div>
					<input
						type="submit"
						value="Submit"
						className="bg-zinc-900 hover:bg-zinc-800 py-2 px-6 min-w-40 inline-block w-auto justify-center rounded-md text-white hover:cursor-pointer my-4"
					/>
				</form>
			</Form>
		</div>
	);
}
