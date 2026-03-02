// Navigation
function navigateTo(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));

    document.getElementById(pageId).classList.add('active');
    const activeLink = document.querySelector(`.nav-links a[href="#${pageId}"]`);
    if (activeLink) activeLink.classList.add('active');

    window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href').substring(1);
        navigateTo(target);
    });
});

// Mobile Menu Toggle
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuToggle.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.textContent = '☰';
    });
});


// --- Notes Logic ---
let notes = JSON.parse(localStorage.getItem('student_notes')) || [];
let activeNoteId = null;

const notesList = document.getElementById('notes-list');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const noteCategory = document.getElementById('note-category');
const saveBtn = document.getElementById('save-note');
const deleteBtn = document.getElementById('delete-note');
const newNoteBtn = document.getElementById('new-note-btn');
const downloadPdfBtn = document.getElementById('download-pdf');
const noteSearch = document.getElementById('note-search');
const aiGenerateBtn = document.getElementById('ai-generate-btn');
const aiLoader = document.getElementById('ai-loader');

const aiKnowledgeBase = {
    "Newton's Laws": {
        title: "نیوٹن کے قوانینِ حرکت",
        category: "Physics",
        content: "نیوٹن کے تین مشہور قوانینِ حرکت درج ذیل ہیں:\n\n1. مادی جمود کا قانون (First Law):\nاگر کوئی جسم ساکن ہے تو وہ ساکن ہی رہے گا، اور اگر وہ حرکت کر رہا ہے تو وہ سیدھی لائن میں اپنی حرکت جاری رکھے گا، بشرطیکہ کوئی بیرونی قوت اس پر اثر انداز نہ ہو۔\n\n2. قوت کا قانون (Second Law):\nکسی جسم پر لگنے والی قوت (F) اس کے ماس (m) اور اسراع (a) کے حاصل ضرب کے برابر ہوتی ہے۔ (F = ma)\n\n3. عمل اور ردِ عمل کا قانون (Third Law):\nہر عمل کا ایک برابر لیکن مخالف سمت میں ردِ عمل ہوتا ہے۔"
    },
    "Fiverr": {
        title: "فائور (Fiverr) پر کامیابی کے طریقے",
        category: "Business",
        content: "فائور پر کام شروع کرنے کے لیے ان باتوں کا خیال رکھیں:\n\n1. بہترین گِگ (Gig) ڈسکرپشن لکھیں۔\n2. کی ورڈز (Keywords) کی تحقیق کریں۔\n3. اچھی کوالٹی کی تصاویر استعمال کریں۔\n4. شروع میں کم قیمت رکھیں تاکہ آرڈرز مل سکیں۔\n5. کلائنٹ کے ساتھ اخلاق سے بات کریں۔"
    },
    "Computer": {
        title: "کمپیوٹر کے بنیادی اجزاء",
        category: "Computer",
        content: "کمپیوٹر کے اہم حصے درج ذیل ہیں:\n\n1. سی پی یو (CPU): یہ کمپیوٹر کا دماغ کہلاتا ہے۔\n2. ریم (RAM): یہ عارضی میموری ہے۔\n3. ہارڈ ڈسک: یہ مستقل اسٹوریج ہے۔\n4. ان پٹ ڈیوائسز: ماؤس، کی بورڈ وغیرہ۔\n5. آؤٹ پٹ ڈیوائسز: مانیٹر، پرنٹر وغیرہ۔"
    },
    "Upwork": {
        title: "اپ ورک (Upwork) پر کام کرنے کا طریقہ",
        category: "Business",
        content: "اپ ورک پر پراجیکٹس حاصل کرنے کے لیے یہ اقدامات کریں:\n\n1. اپنی پروفائل کو 100% مکمل کریں۔\n2. اپنی مہارت کے مطابق پراجیکٹس تلاش کریں۔\n3. ایک جامع اور بہترین پروپوزل (Proposal) لکھیں۔\n4. کلائنٹ کے سوالات کا بروقت جواب دیں۔\n5. اپنے پورٹ فولیو میں بہترین کام شامل کریں۔"
    },
    "Math": {
        title: "ریاضی (Mathematics) کی اہمیت",
        category: "Math",
        content: "ریاضی نہ صرف ایک مضمون ہے بلکہ یہ زندگی کے ہر شعبے میں استعمال ہوتی ہے:\n\n1. الجبرا (Algebra): نامعلوم مقداروں کو تلاش کرنے کے لیے۔\n2. جیومیٹری (Geometry): شکلوں اور پیمائش کے مابین تعلق۔\n3. کیلکولس (Calculus): تبدیلی کی رفتار کو سمجھنے کے لیے۔\n\nریاضی کی مشق (Practice) ہی اس میں مہارت کا بہترین طریقہ ہے۔"
    },
    "English": {
        title: "انگریزی زبان سیکھنے کے آسان طریقے",
        category: "General",
        content: "انگریزی زبان میں مہارت حاصل کرنے کے لیے ان تجاویز پر عمل کریں:\n\n1. روزانہ انگریزی اخبار یا کتابیں پڑھیں۔\n2. انگریزی فلمیں اور دستاویزی فلمیں دیکھیں۔\n3. نئے الفاظ سیکھیں اور انہیں اپنی گفتگو میں استعمال کریں۔\n4. کسی دوست کے ساتھ انگریزی میں بات کرنے کی مشق کریں۔\n5. گرامر کے بنیادی اصولوں کو سمجھیں۔"
    }
};


function renderNotesList(filter = '') {
    notesList.innerHTML = '';
    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(filter.toLowerCase())
    );

    filteredNotes.forEach(note => {
        const li = document.createElement('li');
        li.className = `note-item ${activeNoteId === note.id ? 'active' : ''}`;
        li.innerHTML = `
            <strong>${note.title || 'بغیر عنوان کے'}</strong>
            <p style="font-size: 0.8rem; color: var(--text-muted)">${note.category} | ${new Date(note.updatedAt).toLocaleDateString()}</p>
        `;
        li.onclick = () => loadNote(note.id);
        notesList.appendChild(li);
    });
}

function loadNote(id) {
    activeNoteId = id;
    const note = notes.find(n => n.id === id);
    noteTitle.value = note.title;
    noteContent.value = note.content;
    noteCategory.value = note.category;
    renderNotesList();
}

saveBtn.onclick = () => {
    if (activeNoteId === null) {
        const newNote = {
            id: Date.now(),
            title: noteTitle.value,
            content: noteContent.value,
            category: noteCategory.value,
            updatedAt: new Date().toISOString()
        };
        notes.unshift(newNote);
        activeNoteId = newNote.id;
    } else {
        const index = notes.findIndex(n => n.id === activeNoteId);
        notes[index] = {
            ...notes[index],
            title: noteTitle.value,
            content: noteContent.value,
            category: noteCategory.value,
            updatedAt: new Date().toISOString()
        };
    }
    localStorage.setItem('student_notes', JSON.stringify(notes));
    renderNotesList();
};

newNoteBtn.onclick = () => {
    activeNoteId = null;
    noteTitle.value = '';
    noteContent.value = '';
    noteCategory.value = 'General';
    renderNotesList();
};

deleteBtn.onclick = () => {
    if (activeNoteId === null) return;
    if (confirm('کیا آپ واقعی یہ نوٹ حذف کرنا چاہتے ہیں؟')) {
        notes = notes.filter(n => n.id !== activeNoteId);
        localStorage.setItem('student_notes', JSON.stringify(notes));
        activeNoteId = null;
        noteTitle.value = '';
        noteContent.value = '';
        renderNotesList();
    }
};

noteSearch.oninput = (e) => {
    renderNotesList(e.target.value);
};

aiGenerateBtn.onclick = async () => {
    const topic = noteTitle.value.trim();
    if (!topic) {
        alert('براہ کرم پہلے عنوان میں کوئی ٹاپک (جیسے Newton یا Fiverr) لکھیں تاکہ میں اس پر نوٹ بنا سکوں۔');
        return;
    }

    aiLoader.style.display = 'flex';
    noteContent.style.display = 'none';
    aiGenerateBtn.disabled = true;

    // Simulate AI thinking time
    setTimeout(() => {
        let generatedContent = "";
        let found = false;

        for (const key in aiKnowledgeBase) {
            if (topic.toLowerCase().includes(key.toLowerCase())) {
                noteTitle.value = aiKnowledgeBase[key].title;
                noteCategory.value = aiKnowledgeBase[key].category;
                generatedContent = aiKnowledgeBase[key].content;
                found = true;
                break;
            }
        }

        if (!found) {
            generatedContent = `یہ موضوع: "${topic}" پر ایک خودکار نوٹ ہے۔\n\nاس موضوع پر مزید تفصیلات جلد شامل کی جائیں گی۔ یہ ایک مثالی نوٹ ہے تاکہ آپ کو ایپ کے فنکشن کا اندازہ ہو سکے۔ آپ یہاں اپنی مرضی سے مزید معلومات لکھ سکتے ہیں۔`;
        }

        noteContent.value = generatedContent;
        aiLoader.style.display = 'none';
        noteContent.style.display = 'block';
        aiGenerateBtn.disabled = false;

        // Auto save
        saveBtn.click();
    }, 2000);
};


// PDF Export
downloadPdfBtn.onclick = () => {
    const element = document.createElement('div');
    element.style.padding = '40px';
    element.style.direction = 'rtl';
    element.style.fontFamily = 'Arial'; // Using standard sans for PDF consistency
    element.innerHTML = `
        <h1 style="color: #0d9488">${noteTitle.value || 'بغیر عنوان کے'}</h1>
        <p style="color: #666">زمرہ: ${noteCategory.value}</p>
        <hr>
        <div style="white-space: pre-wrap; margin-top: 20px;">${noteContent.value}</div>
        <footer style="margin-top: 50px; border-top: 1px solid #eee; padding-top: 10px; font-size: 10px; color: #999">
            تیار کردہ: StudentHub Pakistan
        </footer>
    `;

    const opt = {
        margin: 10,
        filename: `${noteTitle.value || 'Note'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
};

// --- AI Chat Logic ---
const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

const aiResponses = {
    "سلام": "وعلیکم السلام! میں آپ کا تعلیمی اسسٹنٹ ہوں۔ آپ کو اپنی پڑھائی میں کس طرح کی مدد کی ضرورت ہے؟",
    "فزکس": "فزکس ایک دلچسپ مضمون ہے! کیا آپ کو نیوٹن کے قوانین، کوانٹم میکانکس، یا کسی اور موضوع کے بارے میں جاننا ہے؟ میں آپ کے لیے نوٹس بھی بنا سکتا ہوں!",
    "کامیاب": "کامیاب ہونے کے لیے مستقل مزاجی اور محنت ضروری ہے۔ میں آپ کو ایک اسٹڈی شیڈول بنانے میں مدد دے سکتا ہوں۔",
    "فری لانس": "فری لانسنگ شروع کرنے کے لیے آپ 'فری لانسنگ گائیڈ' سیکشن دیکھیں یا مجھ سے Fiverr یا Upwork کے بارے میں پوچھیں۔",
    "نوٹ": "آپ 'نوٹس میکر' سیکشن میں جا کر کسی بھی ٹاپک کا عنوان لکھیں اور 'AI سے نوٹ بنائیں' پر کلک کریں، میں آپ کے لیے پورا نوٹ لکھ دوں گا!",
    "fiverr": "Fiverr پر کامیاب ہونے کے لیے 'Keywords' اور اچھی 'Thumbnail' بہت اہم ہیں۔",
    "upwork": "Upwork ایک پروفیشنل پلیٹ فارم ہے۔ وہاں اپنی پروفائل 100% مکمل رکھیں اور اچھے پروپوزل لکھیں۔",
    "english": "انگریزی بہتر کرنے کے لیے روزانہ پڑھنے اور سننے کی مشق کریں۔ میں آپ کی گرامر میں بھی مدد کر سکتا ہوں!",
    "math": "ریاضی میں مہارت کے لیے فارمولوں کو سمجھنا اور مشق کرنا ضروری ہے۔ آپ کو کس ٹاپک میں مشکل ہو رہی ہے؟",
    "help": "میں آپ کے لیے نوٹس بنا سکتا ہوں، آپ کو فری لانسنگ کے بارے میں بتا سکتا ہوں، اور آپ کے تعلیمی سوالات کے جواب دے سکتا ہوں۔",
    "default": "یہ ایک بہت اچھا سوال ہے! میں فی الحال ایک لرننگ موڈ میں ہوں، لیکن میں آپ کو اس موضوع پر بہترین وسائل فراہم کر سکتا ہوں۔ کیا آپ مزید تفصیل بتا سکتے ہیں؟"
};

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerHTML = `<p>${text}</p>`;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

sendBtn.onclick = () => {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    userInput.value = '';

    setTimeout(() => {
        let response = aiResponses["default"];
        const lowerText = text.toLowerCase();
        for (let key in aiResponses) {
            if (lowerText.includes(key.toLowerCase())) {
                response = aiResponses[key];
                break;
            }
        }
        addMessage(response, 'ai');
    }, 1000);
};

// --- Freelancing Guides ---
const guides = {
    fiverr: `
        <h3>Fiverr پر کامیابی کا سفر</h3>
        <div class="guide-step">
            <h4>1. نش (Niche) کا انتخاب</h4>
            <p>سب سے پہلے اپنی وہ مہارت منتخب کریں جس میں آپ بہترین ہیں۔ گرافک ڈیزائن، کونٹینٹ رائٹنگ، یا پروگرامنگ؟</p>
        </div>
        <div class="guide-step">
            <h4>2. مؤثر گِگ (Gig) کی تیاری</h4>
            <p>آپ کے گِگ کی تصویر دیدہ زیب ہونی چاہیے اور ڈسکرپشن میں واضح ہو کہ آپ کلائنٹ کا مسئلہ کیسے حل کریں گے۔</p>
        </div>
        <div class="guide-step">
            <h4>3. ایس ای او (SEO)</h4>
            <p>لو-کمپیٹیشن کی ورڈز استعمال کریں تاکہ آپ کا گِگ پہلے صفحے پر نظر آئے۔</p>
        </div>
    `,
    upwork: `
        <h3>Upwork پر پروفیشنل آغاز</h3>
        <div class="guide-step">
            <h4>1. پروفائل کی تکمیل</h4>
            <p>اپنی پروفائل کو 100% مکمل کریں، ایک پروفیشنل تصویر لگائیں اور اپنی کامیابیوں کا ذکر کریں۔</p>
        </div>
        <div class="guide-step">
            <h4>2. جِتنی اچھی پروپوزل (Proposal)</h4>
            <p>کاپی پیسٹ پروپوزل سے بچیں۔ کلائنٹ کے کام کو پڑھیں اور اسے بتائیں کہ آپ ہی کیوں بہترین چوائس ہیں۔</p>
        </div>
        <div class="guide-step">
            <h4>3. بیجز حاصل کریں</h4>
            <p>شروع میں چھوٹے پراجیکٹس کریں تاکہ آپ کو 'Rising Talent' یا 'Top Rated' کا ٹیگ مل سکے۔</p>
        </div>
    `,
    tips: `
        <h3>پاکستانی فری لانسرز کے لیے خاص مشورے</h3>
        <ul style="padding-right: 1.5rem">
            <li>انگلش کمیونیکیشن پر کام کریں، یہ کلائنٹ کے ساتھ بات چیت میں بہت کام آتی ہے۔</li>
            <li>پیمنٹ میتھڈ کے لیے 'Payoneer' کا استعمال کریں جو پاکستان میں آسانی سے جیز کیش سے لنک ہو جاتا ہے۔</li>
            <li>ہمیشہ وقت پر کام ڈیلیور کریں تاکہ اچھے ریویوز ملیں۔</li>
        </ul>
    `
};

function showGuide(guideKey) {
    document.getElementById('guide-content').innerHTML = guides[guideKey];
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('onclick').includes(guideKey));
    });
}

// Initialize
renderNotesList();
showGuide('fiverr');
navigateTo('home');
