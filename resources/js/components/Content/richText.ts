/** Typography for server-sanitised rich text (CMS blocks, blog articles). */
export const richTextClasses = [
    'text-body-lg text-text',
    '[&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:scroll-mt-28 [&_h2]:text-h2 [&_h2]:text-ink',
    '[&_h3]:mt-8 [&_h3]:mb-4 [&_h3]:scroll-mt-28 [&_h3]:text-h3 [&_h3]:text-ink',
    '[&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1',
    '[&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline',
    '[&_strong]:text-ink [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic',
    '[&_img]:my-6 [&_img]:rounded-lg [&_hr]:my-8 [&_hr]:border-line',
    '[&>:first-child]:mt-0 [&>:last-child]:mb-0',
].join(' ');
