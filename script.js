/* =========================================================
   LETTERS TO JULIET
   MAIN JAVASCRIPT
========================================================= */


/* =========================================================
   BASIC ELEMENTS
========================================================= */

const wall =
    document.getElementById("letters");

const scene =
    document.getElementById("scene");

const writingOverlay =
    document.getElementById("writingOverlay");

const modal =
    document.getElementById("modal");


/* =========================================================
   WALL LETTER DATA
========================================================= */

const notes = [
    "Dear Juliet...",
    "I miss you.",
    "For someone special",
    "Will we meet again?",
    "Thank you.",
    "I still believe.",
    "To my future self",
    "A secret...",
    "I love you.",
    "Please remember me.",
    "One day in Verona",
    "I found courage.",
    "For my mother",
    "Dear stranger",
    "I hope you're happy.",
    "A wish",
    "From Thailand",
    "To someone I lost."
];


/* =========================================================
   RANDOM HELPERS
========================================================= */

function random(min, max) {

    return Math.random() *
        (max - min) +
        min;
}


function randomInt(min, max) {

    return Math.floor(
        random(min, max + 1)
    );
}


/* =========================================================
   PAPER COLORS
========================================================= */

const paperColors = [
    "#f1dfbd",
    "#ead5ad",
    "#e3c89b",
    "#f3e5c7",
    "#d9bc8c",
    "#e7d1a7",
    "#f0ddba"
];


/* =========================================================
   LETTER PHYSICS
========================================================= */

const letterPhysics =
    new WeakMap();

let physicsRunning =
    false;


/* =========================================================
   INIT LETTER PHYSICS
========================================================= */

function initLetterPhysics(
    letter,
    x,
    y
) {

    letterPhysics.set(
        letter,
        {
            x: x,
            y: y,

            targetX: x,
            targetY: y,

            vx: 0,
            vy: 0,

            homeX: x,
            homeY: y
        }
    );
}


/* =========================================================
   GET LETTER POSITION
========================================================= */

function getLetterPosition(
    letter
) {

    const data =
        letterPhysics.get(letter);

    if (data) {
        return data;
    }

    const x =
        parseFloat(
            getComputedStyle(letter)
                .getPropertyValue("--x")
        ) || 0;

    const y =
        parseFloat(
            getComputedStyle(letter)
                .getPropertyValue("--y")
        ) || 0;

    initLetterPhysics(
        letter,
        x,
        y
    );

    return letterPhysics.get(
        letter
    );
}


/* =========================================================
   KEEP LETTER INSIDE WALL
========================================================= */

function clampLetter(
    letter,
    x,
    y
) {

    if (!wall) {

        return {
            x: x,
            y: y
        };
    }

    const maxX =
        Math.max(
            0,
            wall.clientWidth -
            letter.offsetWidth
        );

    const maxY =
        Math.max(
            0,
            wall.clientHeight -
            letter.offsetHeight
        );

    return {

        x: Math.max(
            0,
            Math.min(
                maxX,
                x
            )
        ),

        y: Math.max(
            0,
            Math.min(
                maxY,
                y
            )
        )
    };
}


/* =========================================================
   RENDER LETTER
========================================================= */

function renderLetter(
    letter,
    data
) {

    const position =
        clampLetter(
            letter,
            data.x,
            data.y
        );

    data.x =
        position.x;

    data.y =
        position.y;

    letter.style.setProperty(
        "--x",
        `${data.x}px`
    );

    letter.style.setProperty(
        "--y",
        `${data.y}px`
    );
}


/* =========================================================
   PHYSICS LOOP
========================================================= */

function startLetterPhysics() {

    if (physicsRunning) {
        return;
    }

    physicsRunning =
        true;

    function update() {

        if (!wall) {

            physicsRunning =
                false;

            return;
        }

        const letters = [
            ...wall.querySelectorAll(
                ".letter"
            )
        ];

        let moving =
            false;

        letters.forEach(
            function (letter) {

                const data =
                    getLetterPosition(
                        letter
                    );

                const dx =
                    data.targetX -
                    data.x;

                const dy =
                    data.targetY -
                    data.y;

                data.vx +=
                    dx * 0.075;

                data.vy +=
                    dy * 0.075;

                data.vx *=
                    0.78;

                data.vy *=
                    0.78;

                data.x +=
                    data.vx;

                data.y +=
                    data.vy;

                renderLetter(
                    letter,
                    data
                );

                if (
                    Math.abs(data.vx) >
                        0.02 ||
                    Math.abs(data.vy) >
                        0.02 ||
                    Math.abs(dx) >
                        0.2 ||
                    Math.abs(dy) >
                        0.2
                ) {

                    moving =
                        true;
                }
            }
        );

        if (moving) {

            requestAnimationFrame(
                update
            );

        }
        else {

            physicsRunning =
                false;
        }
    }

    requestAnimationFrame(
        update
    );
}


/* =========================================================
   PUSH LETTERS FROM POINT
========================================================= */

function pushLettersFromPoint(
    mouseX,
    mouseY,
    strengthMultiplier = 1
) {

    if (!wall) {
        return;
    }

    const letters = [
        ...wall.querySelectorAll(
            ".letter"
        )
    ];

    const influence =
        180;

    letters.forEach(
        function (letter) {

            const data =
                getLetterPosition(
                    letter
                );

            const width =
                letter.offsetWidth;

            const height =
                letter.offsetHeight;

            const centerX =
                data.x +
                width / 2;

            const centerY =
                data.y +
                height / 2;

            const dx =
                centerX -
                mouseX;

            const dy =
                centerY -
                mouseY;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );

            if (
                distance >=
                influence
            ) {
                return;
            }

            let angle;

            if (
                distance < 0.01
            ) {

                angle =
                    Math.random() *
                    Math.PI *
                    2;

            }
            else {

                angle =
                    Math.atan2(
                        dy,
                        dx
                    );
            }

            const force =
                Math.pow(
                    (
                        influence -
                        distance
                    ) /
                    influence,
                    2
                );

            const push =
                force *
                18 *
                strengthMultiplier;

            data.targetX +=
                Math.cos(angle) *
                push;

            data.targetY +=
                Math.sin(angle) *
                push;

            const position =
                clampLetter(
                    letter,
                    data.targetX,
                    data.targetY
                );

            data.targetX =
                position.x;

            data.targetY =
                position.y;
        }
    );

    startLetterPhysics();
}


/* =========================================================
   LETTER COLLISION
========================================================= */

function resolveLetterCollisions() {

    if (!wall) {
        return;
    }

    const letters = [
        ...wall.querySelectorAll(
            ".letter"
        )
    ];

    for (
        let i = 0;
        i < letters.length;
        i++
    ) {

        for (
            let j = i + 1;
            j < letters.length;
            j++
        ) {

            const a =
                letters[i];

            const b =
                letters[j];

            const da =
                getLetterPosition(a);

            const db =
                getLetterPosition(b);

            const aw =
                a.offsetWidth;

            const ah =
                a.offsetHeight;

            const bw =
                b.offsetWidth;

            const bh =
                b.offsetHeight;

            const acx =
                da.targetX +
                aw / 2;

            const acy =
                da.targetY +
                ah / 2;

            const bcx =
                db.targetX +
                bw / 2;

            const bcy =
                db.targetY +
                bh / 2;

            const dx =
                bcx - acx;

            const dy =
                bcy - acy;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );

            const minDistance =
                Math.min(
                    70,
                    (
                        Math.min(
                            aw,
                            ah
                        ) +
                        Math.min(
                            bw,
                            bh
                        )
                    ) / 2
                );

            if (
                distance <
                minDistance
            ) {

                const angle =
                    distance < 0.01
                        ? Math.random() *
                          Math.PI *
                          2
                        : Math.atan2(
                            dy,
                            dx
                        );

                const amount =
                    (
                        minDistance -
                        distance
                    ) *
                    0.45;

                da.targetX -=
                    Math.cos(angle) *
                    amount;

                da.targetY -=
                    Math.sin(angle) *
                    amount;

                db.targetX +=
                    Math.cos(angle) *
                    amount;

                db.targetY +=
                    Math.sin(angle) *
                    amount;
            }
        }
    }

    startLetterPhysics();
}


/* =========================================================
   CREATE WALL LETTER
========================================================= */

function createWallLetter(
    text,
    index,
    customX = null,
    customY = null
) {

    if (!wall) {
        return null;
    }

    const letter =
        document.createElement(
            "div"
        );

    letter.className =
        "letter";

    const width =
        randomInt(62, 105);

    const height =
        randomInt(45, 82);

    const areaWidth =
        wall.clientWidth;

    const areaHeight =
        wall.clientHeight;

    const x =
        customX !== null
            ? customX
            : randomInt(
                5,
                Math.max(
                    5,
                    areaWidth -
                    width -
                    5
                )
            );

    const y =
        customY !== null
            ? customY
            : randomInt(
                5,
                Math.max(
                    5,
                    areaHeight -
                    height -
                    5
                )
            );

    const rotation =
        randomInt(
            -9,
            9
        );

    const scale =
        random(
            0.94,
            1.04
        );

    const fontSize =
        randomInt(
            9,
            12
        );

    const paperColor =
        paperColors[
            randomInt(
                0,
                paperColors.length - 1
            )
        ];

    const age =
        Math.random();

    if (age < 0.18) {

        letter.classList.add(
            "very-old"
        );

    }
    else if (age < 0.48) {

        letter.classList.add(
            "old"
        );

    }
    else {

        letter.classList.add(
            "new"
        );
    }

    if (
        Math.random() <
        0.20
    ) {

        letter.classList.add(
            "crumpled"
        );
    }

    letter.style.setProperty(
        "--letter-width",
        `${width}px`
    );

    letter.style.setProperty(
        "--letter-height",
        `${height}px`
    );

    letter.style.setProperty(
        "--x",
        `${x}px`
    );

    letter.style.setProperty(
        "--y",
        `${y}px`
    );

    letter.style.setProperty(
        "--rotation",
        `${rotation}deg`
    );

    letter.style.setProperty(
        "--scale",
        scale
    );

    letter.style.setProperty(
        "--font-size",
        `${fontSize}px`
    );

    letter.style.setProperty(
        "--paper-color",
        paperColor
    );

    letter.textContent =
        text;

    initLetterPhysics(
        letter,
        x,
        y
    );


    /* =====================================================
       CLICK
    ===================================================== */

    letter.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            if (
                letter.dataset.dragged ===
                "true"
            ) {

                letter.dataset.dragged =
                    "false";

                return;
            }

            readLetter(text);
        }
    );


    wall.appendChild(
        letter
    );

    return letter;
}


/* =========================================================
   INITIAL WALL
========================================================= */

function createInitialLetters() {

    if (!wall) {
        return;
    }

    wall.innerHTML =
        "";

    for (
        let i = 0;
        i < 42;
        i++
    ) {

        const text =
            notes[
                i %
                notes.length
            ];

        createWallLetter(
            text,
            i
        );
    }

    setTimeout(
        function () {

            resolveLetterCollisions();

        },
        150
    );
}


/* =========================================================
   PAGE LOAD
========================================================= */

window.addEventListener(
    "load",
    function () {

        createInitialLetters();

        setupHandwriting();

        setupPaperPatterns();

        loadPaperPattern();

        loadSavedLetter();

        setupJulietParallax();

    }
);


/* =========================================================
   GENERAL MODAL
========================================================= */

function readLetter(
    text
) {

    const title =
        document.getElementById(
            "modalTitle"
        );

    const content =
        document.getElementById(
            "modalText"
        );

    if (!modal) {
        return;
    }

    if (title) {

        title.textContent =
            "A letter from the wall";
    }

    if (content) {

        content.textContent =
            text +
            " This little note was left here by someone who wanted Juliet to hear it.";
    }

    modal.classList.add(
        "show"
    );
}


function julietMessage() {

    const title =
        document.getElementById(
            "modalTitle"
        );

    const content =
        document.getElementById(
            "modalText"
        );

    if (!modal) {
        return;
    }

    if (title) {

        title.textContent =
            "Juliet is listening";
    }

    if (content) {

        content.textContent =
            "Perhaps you came here with something you have never said aloud. You can leave it on the wall.";
    }

    modal.classList.add(
        "show"
    );
}


function closeModal() {

    if (modal) {

        modal.classList.remove(
            "show"
        );
    }
}


if (modal) {

    modal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                modal
            ) {

                closeModal();
            }
        }
    );
}


/* =========================================================
   WRITING POPUP
========================================================= */

function openWrite() {

    if (!writingOverlay) {
        return;
    }

    writingOverlay.classList.add(
        "show"
    );

    document.body.style.overflow =
        "hidden";


    /*
     * รอ popup แสดงก่อน
     * แล้วค่อย resize canvas
     */

    requestAnimationFrame(
        function () {

            resizeHandwritingCanvas();

            const content =
                document.getElementById(
                    "letterContent"
                );

            if (content) {

                content.focus();

                /*
                 * ให้ cursor ไปท้ายข้อความ
                 */
                try {

                    content.selectionStart =
                        content.value.length;

                    content.selectionEnd =
                        content.value.length;

                }
                catch (error) {
                    console.warn(error);
                }
            }
        }
    );
}


function closeWriting() {

    if (!writingOverlay) {
        return;
    }

    writingOverlay.classList.remove(
        "show"
    );

    document.body.style.overflow =
        "";
}


/* =========================================================
   ESC CLOSE
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key ===
            "Escape"
        ) {

            closeModal();

            closeWriting();
        }
    }
);


/* =========================================================
   WRITING MODE
========================================================= */

function setWritingMode(
    mode,
    button
) {

    const paper =
        document.querySelector(
            ".letter-paper"
        );

    const textarea =
        document.getElementById(
            "letterContent"
        );

    const ending =
        document.getElementById(
            "letterEnding"
        );

    const signature =
        document.getElementById(
            "letterSignature"
        );

    const canvas =
        document.getElementById(
            "handwritingCanvas"
        );

    if (!paper) {
        return;
    }


    document
        .querySelectorAll(
            ".tool-btn"
        )
        .forEach(
            function (btn) {

                btn.classList.remove(
                    "active"
                );
            }
        );


    if (button) {

        button.classList.add(
            "active"
        );
    }


    /* =====================================================
       HANDWRITE MODE
    ===================================================== */

    if (
        mode ===
        "hand"
    ) {

        paper.classList.add(
            "handwriting"
        );


        requestAnimationFrame(
            function () {

                resizeHandwritingCanvas();

            }
        );


        if (canvas) {

            canvas.style.pointerEvents =
                "auto";

            canvas.style.opacity =
                "1";
        }


        if (textarea) {

            textarea.style.opacity =
                "0.18";

            textarea.style.pointerEvents =
                "none";
        }


        if (ending) {

            ending.style.opacity =
                "0.18";

            ending.style.pointerEvents =
                "none";
        }


        if (signature) {

            signature.style.opacity =
                "0.18";

            signature.style.pointerEvents =
                "none";
        }

    }


    /* =====================================================
       TYPE MODE
    ===================================================== */

    else {

        paper.classList.remove(
            "handwriting"
        );


        if (canvas) {

            canvas.style.pointerEvents =
                "none";

            canvas.style.opacity =
                "0";
        }


        if (textarea) {

            textarea.style.opacity =
                "1";

            textarea.style.pointerEvents =
                "auto";
        }


        if (ending) {

            ending.style.opacity =
                "1";

            ending.style.pointerEvents =
                "auto";
        }


        if (signature) {

            signature.style.opacity =
                "1";

            signature.style.pointerEvents =
                "auto";
        }
    }
}


/* =========================================================
   CLEAR LETTER
========================================================= */

function clearLetter() {

    const content =
        document.getElementById(
            "letterContent"
        );

    const ending =
        document.getElementById(
            "letterEnding"
        );

    const signature =
        document.getElementById(
            "letterSignature"
        );

    const canvas =
        document.getElementById(
            "handwritingCanvas"
        );


    if (content) {

        content.value =
            "Dear Juliet,";
    }


    if (ending) {

        ending.value =
            "With love,";
    }


    if (signature) {

        signature.value =
            "";
    }


    if (canvas) {

        const ctx =
            canvas.getContext(
                "2d"
            );

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );
    }
}


/* =========================================================
   SAVE LETTER
   LOCAL STORAGE + PNG
========================================================= */

function saveLetter() {

    const content =
        document.getElementById(
            "letterContent"
        );

    const ending =
        document.getElementById(
            "letterEnding"
        );

    const signature =
        document.getElementById(
            "letterSignature"
        );

    const canvas =
        document.getElementById(
            "handwritingCanvas"
        );

    if (!content) {
        return;
    }


    if (
        content.value.trim() ===
        ""
    ) {

        alert(
            "Please write something to Juliet first."
        );

        content.focus();

        return;
    }


    /*
     * สร้าง PNG ก่อน
     */

    const png =
        createLetterPNG();

    downloadPNG(
    png,
    "letter-to-juliet.png"
);
        
    if (!png) {
        return;
    }


    const letter = {

        content:
            content.value,

        ending:
            ending
                ? ending.value
                : "",

        signature:
            signature
                ? signature.value
                : "",

        handwriting:
            canvas
                ? canvas.toDataURL(
                    "image/png"
                )
                : "",

        png:
            png,

        pattern:
            document
                .querySelector(
                    ".letter-paper"
                )
                ?.dataset.pattern ||
            "old",

        savedAt:
            new Date().toISOString()
    };


    try {

        localStorage.setItem(
            "julietLetter",
            JSON.stringify(
                letter
            )
        );

    }
    catch (error) {

        console.error(
            "Could not save letter:",
            error
        );

        alert(
            "Could not save the letter."
        );

        return;
    }


    /*
     * แสดงจดหมาย PNG
     */

    showFloatingLetter(
        png
    );

    closeWriting();
}


/* =========================================================
   FINISH LETTER
   PNG ONLY
========================================================= */
function finishLetter() {

    const content =
        document.getElementById("letterContent");

    const ending =
        document.getElementById("letterEnding");

    const signature =
        document.getElementById("letterSignature");

    const canvas =
        document.getElementById("handwritingCanvas");

    if (!content) {
        return;
    }

    if (content.value.trim() === "") {

        alert(
            "Please write something to Juliet first."
        );

        content.focus();

        return;
    }

    // =====================================
    // CREATE PNG
    // =====================================

    const png = createLetterPNG();

    if (!png) {
        return;
    }


    // =====================================
    // CREATE LETTER DATA
    // =====================================

    const letter = {

        id: Date.now(),

        content:
            content.value.trim(),

        ending:
            ending
                ? ending.value.trim()
                : "",

        signature:
            signature
                ? signature.value.trim()
                : "Anonymous",

        handwriting:
            canvas
                ? canvas.toDataURL("image/png")
                : "",

        png: png,

        pattern:
            document
                .querySelector(".letter-paper")
                ?.dataset.pattern || "old",

        status: "waiting",

        reply: "",

        createdAt:
            new Date().toISOString()

    };


    // =====================================
    // SAVE ALL LETTERS
    // =====================================

    let letters = [];

    try {

        letters =
            JSON.parse(
                localStorage.getItem(
                    "julietLetters"
                )
            ) || [];

    }
    catch (error) {

        console.error(error);

        letters = [];

    }


    letters.push(letter);


    try {

        localStorage.setItem(
            "julietLetters",
            JSON.stringify(letters)
        );

    }
    catch (error) {

        console.error(
            "Could not save letter:",
            error
        );

        alert(
            "Could not save the letter."
        );

        return;
    }


    // =====================================
    // SHOW FLOATING PNG
    // =====================================

    showFloatingLetter(
        png,
        letter.id
    );


    // =====================================
    // CLEAR + CLOSE
    // =====================================

    clearLetter();

    closeWriting();
}

/* =========================================================
   LOAD SAVED LETTER
========================================================= */

function loadSavedLetter() {

    let saved =
        null;

    try {

        saved =
            localStorage.getItem(
                "julietLetter"
            );

    }
    catch (error) {

        console.error(
            error
        );

        return;
    }


    if (!saved) {
        return;
    }


    try {

        const data =
            JSON.parse(
                saved
            );

        const content =
            document.getElementById(
                "letterContent"
            );

        const ending =
            document.getElementById(
                "letterEnding"
            );

        const signature =
            document.getElementById(
                "letterSignature"
            );


        if (
            content &&
            typeof data.content ===
            "string"
        ) {

            content.value =
                data.content;
        }


        if (
            ending &&
            typeof data.ending ===
            "string"
        ) {

            ending.value =
                data.ending;
        }


        if (
            signature &&
            typeof data.signature ===
            "string"
        ) {

            signature.value =
                data.signature;
        }


        /*
         * โหลด pattern ที่เคยใช้
         */

        if (
            data.pattern
        ) {

            const paper =
                document.querySelector(
                    ".letter-paper"
                );

            if (paper) {

                paper.dataset.pattern =
                    data.pattern;
            }
        }

    }
    catch (error) {

        console.error(
            "Could not load saved letter:",
            error
        );
    }
}


/* =========================================================
   PAPER PATTERNS
========================================================= */

function setupPaperPatterns() {

    const paper =
        document.querySelector(
            ".letter-paper"
        );

    const patternButtons =
        document.querySelectorAll(
            ".pattern-btn"
        );

    if (
        !paper ||
        !patternButtons.length
    ) {

        return;
    }


    patternButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    event.stopPropagation();


                    const pattern =
                        button.dataset.pattern;

                    if (!pattern) {
                        return;
                    }


                    patternButtons.forEach(
                        function (btn) {

                            btn.classList.remove(
                                "active"
                            );
                        }
                    );


                    button.classList.add(
                        "active"
                    );


                    paper.dataset.pattern =
                        pattern;


                    paper.classList.remove(
                        "pattern-old",
                        "pattern-cream",
                        "pattern-rose",
                        "pattern-blue",
                        "pattern-lined"
                    );


                    paper.classList.add(
                        "pattern-" +
                        pattern
                    );


                    try {

                        localStorage.setItem(
                            "julietPaperPattern",
                            pattern
                        );

                    }
                    catch (error) {

                        console.warn(
                            "Could not save paper pattern:",
                            error
                        );
                    }
                }
            );
        }
    );
}


/* =========================================================
   LOAD PAPER PATTERN
========================================================= */

function loadPaperPattern() {

    const paper =
        document.querySelector(
            ".letter-paper"
        );

    const patternButtons =
        document.querySelectorAll(
            ".pattern-btn"
        );

    if (
        !paper ||
        !patternButtons.length
    ) {

        return;
    }


    let savedPattern =
        null;

    try {

        savedPattern =
            localStorage.getItem(
                "julietPaperPattern"
            );

    }
    catch (error) {

        console.warn(error);
    }


    const pattern =
        savedPattern ||
        "old";


    paper.dataset.pattern =
        pattern;


    paper.classList.remove(
        "pattern-old",
        "pattern-cream",
        "pattern-rose",
        "pattern-blue",
        "pattern-lined"
    );


    paper.classList.add(
        "pattern-" +
        pattern
    );


    patternButtons.forEach(
        function (button) {

            button.classList.toggle(
                "active",
                button.dataset.pattern ===
                pattern
            );
        }
    );
}


/* =========================================================
   HANDWRITING
========================================================= */

let handwritingReady =
    false;

let handwritingDrawing =
    false;

let handwritingCtx =
    null;


/* =========================================================
   RESIZE HANDWRITING CANVAS
========================================================= */

function resizeHandwritingCanvas() {

    const canvas =
        document.getElementById(
            "handwritingCanvas"
        );

    const paper =
        document.querySelector(
            ".letter-paper"
        );

    if (
        !canvas ||
        !paper
    ) {

        return;
    }


    const rect =
        canvas.getBoundingClientRect();


    if (
        rect.width <= 0 ||
        rect.height <= 0
    ) {

        return;
    }


    /*
     * เก็บภาพเดิมไว้ก่อน resize
     */

    let oldCanvas =
        null;

    if (
        canvas.width > 0 &&
        canvas.height > 0
    ) {

        oldCanvas =
            document.createElement(
                "canvas"
            );

        oldCanvas.width =
            canvas.width;

        oldCanvas.height =
            canvas.height;

        const oldCtx =
            oldCanvas.getContext(
                "2d"
            );

        oldCtx.drawImage(
            canvas,
            0,
            0
        );
    }


    const dpr =
        window.devicePixelRatio ||
        1;


    canvas.width =
        Math.round(
            rect.width * dpr
        );

    canvas.height =
        Math.round(
            rect.height * dpr
        );


    canvas.style.width =
        `${rect.width}px`;

    canvas.style.height =
        `${rect.height}px`;


    const ctx =
        canvas.getContext(
            "2d"
        );


    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );


    ctx.lineCap =
        "round";

    ctx.lineJoin =
        "round";


    handwritingCtx =
        ctx;

    handwritingReady =
        true;


    /*
     * คืนภาพเดิม
     */

    if (oldCanvas) {

        ctx.drawImage(
            oldCanvas,
            0,
            0,
            oldCanvas.width / dpr,
            oldCanvas.height / dpr,
            0,
            0,
            rect.width,
            rect.height
        );
    }
}


/* =========================================================
   SETUP HANDWRITING
========================================================= */

function setupHandwriting() {

    const canvas =
        document.getElementById(
            "handwritingCanvas"
        );

    if (!canvas) {
        return;
    }


    canvas.style.pointerEvents =
        "none";


    function getPoint(
        event
    ) {

        const rect =
            canvas.getBoundingClientRect();

        return {

            x:
                event.clientX -
                rect.left,

            y:
                event.clientY -
                rect.top
        };
    }


    /* =====================================================
       POINTER DOWN
    ===================================================== */

    canvas.addEventListener(
        "pointerdown",
        function (event) {

            if (
                !handwritingReady
            ) {

                resizeHandwritingCanvas();
            }


            handwritingDrawing =
                true;


            try {

                canvas.setPointerCapture(
                    event.pointerId
                );

            }
            catch (error) {

                console.warn(
                    error
                );
            }


            const point =
                getPoint(event);


            const ctx =
                handwritingCtx ||
                canvas.getContext(
                    "2d"
                );


            const colorInput =
                document.getElementById(
                    "inkColor"
                );

            const sizeInput =
                document.getElementById(
                    "penSize"
                );


            ctx.strokeStyle =
                colorInput
                    ? colorInput.value
                    : "#49352a";


            ctx.lineWidth =
                sizeInput
                    ? Number(
                        sizeInput.value
                    )
                    : 3;


            ctx.lineCap =
                "round";

            ctx.lineJoin =
                "round";


            ctx.beginPath();

            ctx.moveTo(
                point.x,
                point.y
            );


            event.preventDefault();
        }
    );


    /* =====================================================
       POINTER MOVE
    ===================================================== */

    canvas.addEventListener(
        "pointermove",
        function (event) {

            if (
                !handwritingDrawing
            ) {

                return;
            }


            const point =
                getPoint(event);


            const ctx =
                handwritingCtx ||
                canvas.getContext(
                    "2d"
                );


            const colorInput =
                document.getElementById(
                    "inkColor"
                );

            const sizeInput =
                document.getElementById(
                    "penSize"
                );


            ctx.strokeStyle =
                colorInput
                    ? colorInput.value
                    : "#49352a";


            ctx.lineWidth =
                sizeInput
                    ? Number(
                        sizeInput.value
                    )
                    : 3;


            ctx.lineTo(
                point.x,
                point.y
            );

            ctx.stroke();


            ctx.beginPath();

            ctx.moveTo(
                point.x,
                point.y
            );


            event.preventDefault();
        }
    );


    /* =====================================================
       STOP DRAWING
    ===================================================== */

    function stopDrawing(
        event
    ) {

        handwritingDrawing =
            false;


        const ctx =
            handwritingCtx;

        if (ctx) {

            ctx.closePath();
        }


        try {

            if (
                event &&
                canvas.hasPointerCapture(
                    event.pointerId
                )
            ) {

                canvas.releasePointerCapture(
                    event.pointerId
                );
            }

        }
        catch (error) {

            console.warn(
                error
            );
        }
    }


    canvas.addEventListener(
        "pointerup",
        stopDrawing
    );

    canvas.addEventListener(
        "pointercancel",
        stopDrawing
    );
}


/* =========================================================
   CREATE LETTER PNG
========================================================= */

function createLetterPNG() {

    const content =
        document.getElementById(
            "letterContent"
        );

    const ending =
        document.getElementById(
            "letterEnding"
        );

    const signature =
        document.getElementById(
            "letterSignature"
        );

    const handwritingCanvas =
        document.getElementById(
            "handwritingCanvas"
        );

    const paper =
        document.querySelector(
            ".letter-paper"
        );


    if (
        !content ||
        !paper
    ) {

        return null;
    }


    const message =
        content.value.trim();

    const endingText =
        ending
            ? ending.value.trim()
            : "";

    const signatureText =
        signature
            ? signature.value.trim()
            : "";


    if (!message) {

        alert(
            "Please write something to Juliet first."
        );

        content.focus();

        return null;
    }


    /* =====================================================
       PNG CANVAS
    ===================================================== */

    const canvas =
        document.createElement(
            "canvas"
        );

    const width =
        900;

    const height =
        650;


    canvas.width =
        width;

    canvas.height =
        height;


    const ctx =
        canvas.getContext(
            "2d"
        );


    /* =====================================================
       PAPER COLOR
    ===================================================== */

    const pattern =
        paper.dataset.pattern ||
        "old";


    let paperColor =
        "#f3e5c7";


    if (
        pattern === "old"
    ) {

        paperColor =
            "#ead5ad";

    }
    else if (
        pattern === "cream"
    ) {

        paperColor =
            "#f3e8ce";

    }
    else if (
        pattern === "rose"
    ) {

        paperColor =
            "#f0d9d0";

    }
    else if (
        pattern === "blue"
    ) {

        paperColor =
            "#dce4e1";

    }
    else if (
        pattern === "lined"
    ) {

        paperColor =
            "#f1ead8";
    }


    ctx.fillStyle =
        paperColor;

    ctx.fillRect(
        0,
        0,
        width,
        height
    );


    /* =====================================================
       PAPER TEXTURE
    ===================================================== */

    for (
        let i = 0;
        i < 4500;
        i++
    ) {

        const x =
            Math.random() *
            width;

        const y =
            Math.random() *
            height;

        const size =
            Math.random() *
            1.7;

        ctx.fillStyle =
            `rgba(
                100,
                75,
                45,
                ${Math.random() * 0.045}
            )`;

        ctx.fillRect(
            x,
            y,
            size,
            size
        );
    }


    /* =====================================================
       LINED PATTERN
    ===================================================== */

    if (
        pattern === "lined"
    ) {

        ctx.strokeStyle =
            "rgba(100,120,140,0.13)";

        ctx.lineWidth =
            1;


        for (
            let y = 145;
            y < 570;
            y += 38
        ) {

            ctx.beginPath();

            ctx.moveTo(
                65,
                y
            );

            ctx.lineTo(
                835,
                y
            );

            ctx.stroke();
        }
    }


    /* =====================================================
       ROSE PATTERN
    ===================================================== */

    if (
        pattern === "rose"
    ) {

        ctx.fillStyle =
            "rgba(130,65,65,0.08)";

        ctx.font =
            "28px Georgia";

        ctx.fillText(
            "❀",
            785,
            590
        );

        ctx.fillText(
            "❀",
            80,
            610
        );
    }


    /* =====================================================
       BLUE PATTERN
    ===================================================== */

    if (
        pattern === "blue"
    ) {

        ctx.fillStyle =
            "rgba(65,85,85,0.12)";

        ctx.font =
            "28px Georgia";

        ctx.fillText(
            "♡",
            790,
            590
        );
    }


    /* =====================================================
       BORDER
    ===================================================== */

    ctx.strokeStyle =
        "rgba(100,70,45,0.25)";

    ctx.lineWidth =
        3;

    ctx.strokeRect(
        20,
        20,
        width - 40,
        height - 40
    );


    /* =====================================================
       HEADER
    ===================================================== */

    ctx.fillStyle =
        "#76553e";

    ctx.font =
        "italic 28px Georgia";

    ctx.fillText(
        "Verona, Italy",
        70,
        80
    );


    ctx.font =
        "30px Georgia";

    ctx.fillText(
        "✦",
        795,
        80
    );


    ctx.strokeStyle =
        "rgba(110,75,45,0.18)";

    ctx.lineWidth =
        1;


    ctx.beginPath();

    ctx.moveTo(
        70,
        105
    );

    ctx.lineTo(
        830,
        105
    );

    ctx.stroke();


    /* =====================================================
       MESSAGE
    ===================================================== */

    ctx.fillStyle =
        "#49352a";

    ctx.font =
        "30px Georgia";


    const lines =
        wrapText(
            ctx,
            message,
            760
        );


    let y =
        155;


    lines.forEach(
        function (line) {

            ctx.fillText(
                line,
                70,
                y
            );

            y +=
                42;
        }
    );


    /* =====================================================
       ENDING
    ===================================================== */

    if (endingText) {

        y +=
            25;

        ctx.font =
            "italic 28px Georgia";


        const endingLines =
            wrapText(
                ctx,
                endingText,
                760
            );


        endingLines.forEach(
            function (line) {

                ctx.fillText(
                    line,
                    70,
                    y
                );

                y +=
                    40;
            }
        );
    }


    /* =====================================================
       SIGNATURE
    ===================================================== */

    if (signatureText) {

        y +=
            10;

        ctx.font =
            "italic 32px Georgia";

        ctx.fillText(
            signatureText,
            70,
            y
        );
    }


    /* =====================================================
       HANDWRITING
    ===================================================== */

    if (
        handwritingCanvas &&
        handwritingReady &&
        handwritingCanvas.width > 0 &&
        handwritingCanvas.height > 0
    ) {

        const sourceWidth =
            handwritingCanvas.width;

        const sourceHeight =
            handwritingCanvas.height;


        ctx.drawImage(
            handwritingCanvas,

            0,
            0,

            sourceWidth,
            sourceHeight,

            70,
            120,

            760,
            380
        );
    }


    /* =====================================================
       RETURN PNG
    ===================================================== */

    return canvas.toDataURL(
        "image/png"
    );
}


/* =========================================================
   TEXT WRAPPING
========================================================= */

function wrapText(
    ctx,
    text,
    maxWidth
) {

    const words =
        text.split(
            /\s+/
        );

    const lines =
        [];

    let line =
        "";


    words.forEach(
        function (word) {

            const testLine =
                line
                    ? line +
                      " " +
                      word
                    : word;


            const width =
                ctx.measureText(
                    testLine
                ).width;


            if (
                width >
                    maxWidth &&
                line
            ) {

                lines.push(
                    line
                );

                line =
                    word;

            }
            else {

                line =
                    testLine;
            }
        }
    );


    if (line) {

        lines.push(
            line
        );
    }


    return lines;
}


/* =========================================================
   FLOATING LETTER SYSTEM
========================================================= */

let floatingLetter =
    null;

let floatingDragging =
    false;

let floatingOffsetX =
    0;

let floatingOffsetY =
    0;


/* =========================================================
   SHOW FLOATING LETTER
========================================================= */

function showFloatingLetter(
    existingPNG = null,
    letterId = null
) {

    const png =
        existingPNG ||
        createLetterPNG();

    if (!png) {
        return;
    }


    const container =
        document.getElementById(
            "floatingLetters"
        );

    if (!container) {
        return;
    }


    if (floatingLetter) {

        floatingLetter.remove();

        floatingLetter = null;
    }


    const img =
        document.createElement("img");


    img.src = png;

    img.className =
        "floating-letter-png";

    img.alt =
        "Letter to Juliet";


    // สำคัญ
    img.dataset.letterId =
        letterId || "";


    const width = 260;


    const startX =
        Math.max(
            10,
            window.innerWidth / 2 -
            width / 2
        );


    const startY =
        Math.max(
            10,
            window.innerHeight / 2 -
            180 / 2
        );


    img.style.left =
        `${startX}px`;

    img.style.top =
        `${startY}px`;

    img.style.width =
        `${width}px`;

    img.style.height =
        "auto";


    const rotation =
        randomInt(-4, 4);


    img.dataset.rotation =
        rotation;


    img.style.transform =
        `rotate(${rotation}deg)`;


    container.appendChild(img);


    floatingLetter = img;


    img.addEventListener(
        "pointerdown",
        startFloatingDrag
    );
}

/* =========================================================
   START FLOATING DRAG
========================================================= */

function startFloatingDrag(
    event
) {

    if (!floatingLetter) {
        return;
    }


    event.preventDefault();


    floatingDragging =
        true;


    floatingLetter.classList.add(
        "dragging"
    );


    try {

        floatingLetter.setPointerCapture(
            event.pointerId
        );

    }
    catch (error) {

        console.warn(
            error
        );
    }


    const rect =
        floatingLetter.getBoundingClientRect();


    floatingOffsetX =
        event.clientX -
        rect.left;


    floatingOffsetY =
        event.clientY -
        rect.top;


    floatingLetter.addEventListener(
        "pointermove",
        moveFloatingDrag
    );


    floatingLetter.addEventListener(
        "pointerup",
        finishFloatingDrag
    );


    floatingLetter.addEventListener(
        "pointercancel",
        finishFloatingDrag
    );
}


/* =========================================================
   MOVE FLOATING DRAG
========================================================= */

function moveFloatingDrag(
    event
) {

    if (
        !floatingDragging ||
        !floatingLetter
    ) {

        return;
    }


    event.preventDefault();


    let x =
        event.clientX -
        floatingOffsetX;

    let y =
        event.clientY -
        floatingOffsetY;


    const width =
        floatingLetter.offsetWidth;

    const height =
        floatingLetter.offsetHeight;


    x =
        Math.max(
            0,
            Math.min(
                window.innerWidth -
                width,
                x
            )
        );


    y =
        Math.max(
            0,
            Math.min(
                window.innerHeight -
                height,
                y
            )
        );


    floatingLetter.style.left =
        `${x}px`;

    floatingLetter.style.top =
        `${y}px`;


    if (!wall) {
        return;
    }


    const wallRect =
        wall.getBoundingClientRect();


    const mouseX =
        event.clientX -
        wallRect.left;

    const mouseY =
        event.clientY -
        wallRect.top;


    pushLettersFromPoint(
        mouseX,
        mouseY,
        3.2
    );
}


/* =========================================================
   FINISH FLOATING DRAG
========================================================= */

function finishFloatingDrag(
    event
) {

    if (!floatingLetter) {
        return;
    }


    floatingDragging =
        false;


    floatingLetter.classList.remove(
        "dragging"
    );


    floatingLetter.removeEventListener(
        "pointermove",
        moveFloatingDrag
    );


    floatingLetter.removeEventListener(
        "pointerup",
        finishFloatingDrag
    );


    floatingLetter.removeEventListener(
        "pointercancel",
        finishFloatingDrag
    );


    if (!wall) {
        return;
    }


    const wallRect =
        wall.getBoundingClientRect();

    const letterRect =
        floatingLetter.getBoundingClientRect();


    const centerX =
        letterRect.left +
        letterRect.width /
        2;


    const centerY =
        letterRect.top +
        letterRect.height /
        2;


    const insideWall =
        centerX >=
            wallRect.left &&
        centerX <=
            wallRect.right &&
        centerY >=
            wallRect.top &&
        centerY <=
            wallRect.bottom;


    if (insideWall) {

        placeFloatingLetterOnWall();
    }
}


/* =========================================================
   PLACE PNG ON WALL
========================================================= */

function placeFloatingLetterOnWall() {

    if (
        !floatingLetter ||
        !wall
    ) {

        return;
    }


    const wallRect =
        wall.getBoundingClientRect();

    const letterRect =
        floatingLetter.getBoundingClientRect();


    let x =
        letterRect.left -
        wallRect.left;


    let y =
        letterRect.top -
        wallRect.top;


    /*
     * PNG บน wall
     */

    const wallImage =
        document.createElement(
            "img"
        );


    wallImage.src =
        floatingLetter.src;

    wallImage.className =
        "placed-letter-png";

    wallImage.alt =
        "Letter on Juliet's wall";


    wallImage.style.position =
        "absolute";


    wallImage.style.left =
        `${x}px`;


    wallImage.style.top =
        `${y}px`;


    wallImage.style.width =
        "150px";


    wallImage.style.height =
        "auto";


    wallImage.style.zIndex =
        "5";


    const rotation =
        floatingLetter.dataset.rotation ||
        randomInt(
            -4,
            4
        );


    wallImage.style.transform =
        `rotate(${rotation}deg)`;


    wall.appendChild(
        wallImage
    );


    /*
     * ให้ PNG ใหม่หลบจดหมายเก่า
     */

    pushLettersFromPoint(
        x + 75,
        y + 94,
        5
    );


    /*
     * ลบ floating
     */

    floatingLetter.remove();

    floatingLetter =
        null;


    /*
     * counter
     */

    const count =
        document.getElementById(
            "letterCount"
        );


    if (count) {

        const current =
            parseInt(
                count.textContent
                    .replace(
                        /,/g,
                        ""
                    )
            ) || 0;


        count.textContent =
            (
                current + 1
            ).toLocaleString();
    }


    /*
     * ให้ wall settle
     */

    setTimeout(
        function () {

            resolveLetterCollisions();

        },
        100
    );
}


/* =========================================================
   JULIET PARALLAX
========================================================= */

function setupJulietParallax() {

    const scene =
        document.querySelector(
            ".scene"
        );

    const julietImage =
        document.getElementById(
            "julietImage"
        );

    const julietLight =
        document.querySelector(
            ".juliet-light"
        );

    const hint =
        document.querySelector(
            ".hint"
        );

    const julietShadow =
        document.querySelector(
            ".juliet-shadow"
        );


    if (
        !scene ||
        !julietImage ||
        !julietLight
    ) {

        return;
    }


    let targetX =
        0;

    let targetY =
        0;

    let currentX =
        0;

    let currentY =
        0;


    scene.addEventListener(
        "mousemove",
        function (event) {

            const rect =
                scene.getBoundingClientRect();


            const mouseX =
                (
                    event.clientX -
                    rect.left
                ) /
                rect.width;


            const mouseY =
                (
                    event.clientY -
                    rect.top
                ) /
                rect.height;


            targetX =
                (
                    mouseX -
                    0.5
                ) *
                2;


            targetY =
                (
                    mouseY -
                    0.5
                ) *
                2;
        }
    );


    function animateJuliet() {

        currentX +=
            (
                targetX -
                currentX
            ) *
            0.045;


        currentY +=
            (
                targetY -
                currentY
            ) *
            0.045;


        const julietX =
            currentX *
            8;


        const julietY =
            currentY *
            4;


        const rotate =
            currentX *
            1.8;


        julietImage.style.setProperty(
            "--juliet-x",
            `${julietX}px`
        );


        julietImage.style.setProperty(
            "--juliet-y",
            `${julietY}px`
        );


        julietImage.style.setProperty(
            "--juliet-rotate",
            `${rotate}deg`
        );


        const lightX =
            currentX *
            24;


        const lightY =
            currentY *
            14;


        julietLight.style.transform =
            `
            translate(
                calc(-50% + ${lightX}px),
                calc(-50% + ${lightY}px)
            )
            `;


        if (hint) {

            const hintX =
                currentX *
                -4;

            const hintY =
                currentY *
                -3;


            hint.style.setProperty(
                "--hint-x",
                `${hintX}px`
            );


            hint.style.setProperty(
                "--hint-y",
                `${hintY}px`
            );
        }


        if (julietShadow) {

            const shadowX =
                currentX *
                -4;


            julietShadow.style.transform =
                `
                translateX(
                    calc(
                        -50% +
                        ${shadowX}px
                    )
                )
                `;
        }


        requestAnimationFrame(
            animateJuliet
        );
    }


    animateJuliet();


    scene.addEventListener(
        "mouseleave",
        function () {

            targetX =
                0;

            targetY =
                0;
        }
    );
}


/* =========================================================
   CANVAS RESIZE
========================================================= */

window.addEventListener(
    "resize",
    function () {

        if (
            writingOverlay &&
            writingOverlay.classList.contains(
                "show"
            )
        ) {

            resizeHandwritingCanvas();
        }
    }
);

function downloadPNG(dataURL, filename) {

    const link =
        document.createElement("a");

    link.href =
        dataURL;

    link.download =
        filename;

    link.click();
}