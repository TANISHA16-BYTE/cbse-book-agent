# Book Agent demo study materials

This package includes four original sample PDFs in `public/demo-materials/`. They are generated for testing the catalogue, Razorpay Test Mode checkout, purchase verification, and private PDF download flow.

- `pyq-demo.pdf`: original board-style questions, not authentic past-year papers.
- `repeated-topics-demo.pdf`: illustrative revision map, not a verified frequency analysis.
- `important-questions-demo.pdf`: original mixed-subject questions and answer hints.
- `board-exam-guide-demo.pdf`: original preparation guide, not an official CBSE publication.

The admin seed endpoint uploads these files to the private Supabase `study-pdfs` bucket and upserts four `is_demo=true` catalogue rows. Demo purchases are accepted only when `RAZORPAY_TEST_MODE=true` and a `rzp_test_` key is configured. A verified test purchase can download the corresponding demo PDF from My Account. Never enable live payments for these demo products. Replace them with reviewed, licensed real materials before launch.
