# Document Summary Assistant

Turn a PDF or image into a short, medium, or long summary. Review the extracted text first, then compare the summary, key points, and main ideas with the source.

[Open the live demo](https://document-summary-assistant-xi-eight.vercel.app/) · [Run locally](#run-locally)

## Preview

These screenshots show the redesigned interface. The hosted demo may still show the earlier layout.

![Desktop upload screen with a file picker and three sample documents](docs/desktop.png)

<details>
<summary>View the narrow-screen layout</summary>

<img src="docs/mobile.png" width="340" alt="Upload screen with the three sample documents stacked vertically">

</details>

## Try it in a minute

1. Select **Renewable energy** under **Try a sample**.
2. Review the text, choose **Short**, and click **Summarize document**.
3. Switch to **Long** to see which details the longer summary includes.

Samples use pre-extracted text. To test PDF parsing or image recognition, upload your own PDF, PNG, JPEG, or WebP file. The app accepts files up to 20 MB. Hosting providers may impose a smaller limit.

## Run locally

With Node.js 20 or later and npm installed, run these commands from the project root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No API key is required for the built-in summarizer.

To enable Gemini, set `GEMINI_API_KEY` in `.env.local` and restart the server. Keep this file out of version control.

For a production build, run `npm run build` followed by `npm start`. Deploy to a host that supports Next.js server routes, such as Vercel.

## Approach

The app separates extraction from summarization so you can spot missing text or OCR errors before generating a summary. The Next.js route [`/api/extract`](app/api/extract/route.ts) validates the upload and sends it to the PDF reader or image OCR engine. The interface keeps the extracted text available so changing the summary length doesn’t require another upload.

The [`/api/summarize`](app/api/summarize/route.ts) route receives the text and requested length. Without a key, the built-in summarizer selects sentences from the source. With Gemini enabled, the model can rephrase the material. Check names, figures, and dates against the original, especially when working with scans.

## Privacy and limitations

Files are processed on the application server. When Gemini is enabled, extracted text may also be sent to Google. Use a sample if the document contains sensitive information.

For best results, use PDFs with selectable text or clear, upright images. If a scanned PDF produces no text, export the page as a PNG or JPEG and upload it for OCR.

## License

MIT License.
