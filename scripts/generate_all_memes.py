import os
from PIL import Image, ImageDraw, ImageFont, ImageOps

BASE_DIR = "/Users/tanishajain/book-agent"
RAW_DIR = os.path.join(BASE_DIR, "public/memes/raw")
OUT_DIR = os.path.join(BASE_DIR, "public/memes")

FONT_PATH = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_TITLE_SIZE = 26
FONT_SUB_SIZE = 22

os.makedirs(OUT_DIR, exist_ok=True)

# 23 Unique Memes categorized across the 7 content pages
MEME_SPECS = [
    # 1. Homepage (4 memes)
    {
        "filename": "home-1.jpg",
        "raw_img": "dilip_joshi.jpg",
        "top_text": "POV: CBSE Board Exam starts in 15 days",
        "bottom_text": "Me calculating if 3 hrs sleep is enough for 95%",
        "tag": "BOARD REALITY"
    },
    {
        "filename": "home-2.jpg",
        "raw_img": "akshay_kumar.jpg",
        "top_text": "Relatives on 10th Result Day:",
        "bottom_text": "Aur beta, Science loge ya Commerce?",
        "tag": "RELATIVE TENSION"
    },
    {
        "filename": "home-3.jpg",
        "raw_img": "paresh_rawal.jpg",
        "top_text": "NCERT watching me open Instagram for '5 mins':",
        "bottom_text": "Utha le re baba, utha le!",
        "tag": "PROCRASTINATION"
    },
    {
        "filename": "home-4.jpg",
        "raw_img": "rowan_atkinson.jpg",
        "top_text": "Looking at 5-mark Question in Pre-Boards:",
        "bottom_text": "Ye chapter syllabus mein kab add hua?!",
        "tag": "EXAM HALL SHOCK"
    },

    # 2. Catalogue (4 memes)
    {
        "filename": "cat-1.jpg",
        "raw_img": "leonardo_dicaprio.jpg",
        "top_text": "When topper buys 5 guidebooks for 1 chapter",
        "bottom_text": "Me with 1 Book Agent kit covering 90% paper",
        "tag": "SMART PREP"
    },
    {
        "filename": "cat-2.jpg",
        "raw_img": "rajpal_yadav.jpg",
        "top_text": "Looking at 10 heavy reference books on table:",
        "bottom_text": "Arey itna sab kab padhunga re baba?!",
        "tag": "BOOK OVERLOAD"
    },
    {
        "filename": "cat-3.jpg",
        "raw_img": "pankaj_tripathi.jpg",
        "top_text": "Class 10th Board Exam Tension:",
        "bottom_text": "Bohot bada sankat hai, par kit se nikal lenge.",
        "tag": "KALEEN BHAIYA"
    },
    {
        "filename": "cat-4.jpg",
        "raw_img": "doge.jpg",
        "top_text": "Buying bulky 800-page refreshers vs Book Agent:",
        "bottom_text": "Much simple, very 95% marks, such relief",
        "tag": "STUDY SMARTER"
    },

    # 3. PYQ Page (3 memes)
    {
        "filename": "pyq-1.jpg",
        "raw_img": "dilip_joshi.jpg",
        "top_text": "When exact same 2019 PYQ comes in 2026 exam:",
        "bottom_text": "Bapuji! Dekha mera dimaag aur luck?!",
        "tag": "PYQ JACKPOT"
    },
    {
        "filename": "pyq-2.jpg",
        "raw_img": "akshay_kumar.jpg",
        "top_text": "Solving 10-year PYQs before pre-boards:",
        "bottom_text": "Zor zor se bolke sabko scheme mat bata!",
        "tag": "SECRET WEAPON"
    },
    {
        "filename": "pyq-3.jpg",
        "raw_img": "rowan_atkinson.jpg",
        "top_text": "When friend says: 'PYQ se paper nahi banta':",
        "bottom_text": "Achaa, zara CBSE ka last 5 saal ka paper dekhna!",
        "tag": "PYQ REALITY"
    },

    # 4. Repeated Topics (3 memes)
    {
        "filename": "rep-1.jpg",
        "raw_img": "paresh_rawal.jpg",
        "top_text": "CBSE paper setter choosing repeated questions:",
        "bottom_text": "Yeh topic toh har saal aayega... bilkul pakka hai!",
        "tag": "100% REPEATED"
    },
    {
        "filename": "rep-2.jpg",
        "raw_img": "pankaj_tripathi.jpg",
        "top_text": "Repeated Reactions & Derivations in Science:",
        "bottom_text": "Inko pata tha... ye hamesha se aane wala tha.",
        "tag": "HIGH WEIGHTAGE"
    },
    {
        "filename": "rep-3.jpg",
        "raw_img": "rajpal_yadav.jpg",
        "top_text": "Me studying only 30% repeated topics:",
        "bottom_text": "Chhota aadmi 85% score karna chahta hai!",
        "tag": "SMART HACK"
    },

    # 5. Important Questions (3 memes)
    {
        "filename": "imp-1.jpg",
        "raw_img": "rowan_atkinson.jpg",
        "top_text": "Trigonometry LHS = RHS Proving Questions:",
        "bottom_text": "Last mein LHS = RHS likh diya, examiner ko kya pata!",
        "tag": "MATHS JUGAD"
    },
    {
        "filename": "imp-2.jpg",
        "raw_img": "dilip_joshi.jpg",
        "top_text": "Science ray diagram without scale & compass:",
        "bottom_text": "Hey Maa Mataji! Ye focus se kahan chali gayi?!",
        "tag": "PHYSICS PANIC"
    },
    {
        "filename": "imp-3.jpg",
        "raw_img": "doge.jpg",
        "top_text": "1-mark MCQ vs 5-mark Case Study Question:",
        "bottom_text": "Cheems fear vs Super Book Agent Confidence",
        "tag": "CASE STUDY"
    },

    # 6. Exam Guide (3 memes)
    {
        "filename": "guide-1.jpg",
        "raw_img": "akshay_kumar.jpg",
        "top_text": "My 30-Day Timetable on Day 1 vs Day 25:",
        "bottom_text": "25 din reels, ab 5 din mein 95% ki tayaari!",
        "tag": "TIMETABLE TRUTH"
    },
    {
        "filename": "guide-2.jpg",
        "raw_img": "rajpal_yadav.jpg",
        "top_text": "Invigilator: 'Only 10 minutes left in exam!'",
        "bottom_text": "Achanak meri handwriting rocket ban gayi!",
        "tag": "EXAM HALL PANIC"
    },
    {
        "filename": "guide-3.jpg",
        "raw_img": "leonardo_dicaprio.jpg",
        "top_text": "Finishing the 3-hour Board Exam 15 mins early:",
        "bottom_text": "Watching everyone ask for extra supplement sheets",
        "tag": "TOPPER FLEX"
    },

    # 7. Free Resources (3 memes)
    {
        "filename": "free-1.jpg",
        "raw_img": "dilip_joshi.jpg",
        "top_text": "When topper shares handwritten notes in group:",
        "bottom_text": "Sunderlal se bhi zyada pyaara lag raha hai topper!",
        "tag": "FREE NOTES"
    },
    {
        "filename": "free-2.jpg",
        "raw_img": "paresh_rawal.jpg",
        "top_text": "Getting official CBSE blueprints & mindmaps for Rs 0:",
        "bottom_text": "Paisa hi paisa hoga... free ka maal hai!",
        "tag": "FREE BLUEPRINT"
    },
    {
        "filename": "free-3.jpg",
        "raw_img": "pankaj_tripathi.jpg",
        "top_text": "Free Formula Sheets & Blueprints download karne ke baad:",
        "bottom_text": "Vishram kijiye, ab sab control mein hai.",
        "tag": "MINDMAP CHILL"
    }
]

def wrap_text(text, font, max_width, draw):
    words = text.split()
    lines = []
    current_line = []
    for word in words:
        test_line = " ".join(current_line + [word])
        bbox = draw.textbbox((0, 0), test_line, font=font)
        w = bbox[2] - bbox[0]
        if w <= max_width:
            current_line.append(word)
        else:
            if current_line:
                lines.append(" ".join(current_line))
            current_line = [word]
    if current_line:
        lines.append(" ".join(current_line))
    return lines

W, H = 600, 600
font_title = ImageFont.truetype(FONT_PATH, FONT_TITLE_SIZE)
font_sub = ImageFont.truetype(FONT_PATH, FONT_SUB_SIZE)
font_tag = ImageFont.truetype(FONT_PATH, 14)

for item in MEME_SPECS:
    raw_path = os.path.join(RAW_DIR, item["raw_img"])
    if not os.path.exists(raw_path):
        print(f"Missing raw image: {raw_path}")
        continue
    
    # 1. Base canvas
    canvas = Image.new("RGB", (W, H), color="#ffffff")
    draw = ImageDraw.Draw(canvas)
    
    # 2. Measure top text
    top_lines = wrap_text(item["top_text"], font_title, W - 40, draw)
    top_text_h = len(top_lines) * 34 + 30
    
    # Measure bottom text
    bottom_lines = wrap_text(item["bottom_text"], font_sub, W - 40, draw)
    bottom_text_h = len(bottom_lines) * 30 + 26
    
    photo_h = H - top_text_h - bottom_text_h
    
    # 3. Render Top Text on white background
    y_offset = 16
    for line in top_lines:
        bbox = draw.textbbox((0, 0), line, font=font_title)
        lw = bbox[2] - bbox[0]
        x = (W - lw) // 2
        draw.text((x, y_offset), line, font=font_title, fill="#111827")
        y_offset += 34
        
    # 4. Process and crop photo
    with Image.open(raw_path) as raw:
        raw_rgb = raw.convert("RGB")
        # Crop center to match (W, photo_h)
        fitted = ImageOps.fit(raw_rgb, (W, photo_h), centering=(0.5, 0.35))
        canvas.paste(fitted, (0, top_text_h))
        
    # 5. Render Bottom Bar
    draw.rectangle([0, H - bottom_text_h, W, H], fill="#0f172a")
    y_b_offset = H - bottom_text_h + 14
    for line in bottom_lines:
        bbox = draw.textbbox((0, 0), line, font=font_sub)
        lw = bbox[2] - bbox[0]
        x = (W - lw) // 2
        # Text shadow
        draw.text((x + 1, y_b_offset + 1), line, font=font_sub, fill="#000000")
        draw.text((x, y_b_offset), line, font=font_sub, fill="#f8fafc")
        y_b_offset += 30
        
    # 6. Tag badge in top-left corner of photo
    tag_str = f"🔥 {item['tag']}"
    t_bbox = draw.textbbox((0, 0), tag_str, font=font_tag)
    tw, th = t_bbox[2] - t_bbox[0], t_bbox[3] - t_bbox[1]
    draw.rounded_rectangle([15, top_text_h + 10, 25 + tw, top_text_h + 18 + th], radius=6, fill="#be123c")
    draw.text((20, top_text_h + 13), tag_str, font=font_tag, fill="#ffffff")
    
    # 7. Add border around whole meme
    draw.rectangle([0, 0, W - 1, H - 1], outline="#cbd5e1", width=2)
    
    out_path = os.path.join(OUT_DIR, item["filename"])
    canvas.save(out_path, quality=92)
    print(f"Generated meme: {item['filename']} using {item['raw_img']}")

print("All 23 real photographic memes successfully created!")
