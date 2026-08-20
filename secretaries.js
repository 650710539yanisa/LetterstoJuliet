/* =========================================================
   JULIET'S SECRETARIES
========================================================= */


/* =========================================================
   BASIC ELEMENTS
========================================================= */

const letterList =
    document.getElementById("letterList");

const letterTotal =
    document.getElementById("letterTotal");

const readingPaper =
    document.getElementById("readingPaper");

const readingTitle =
    document.getElementById("readingTitle");

const readingMessage =
    document.getElementById("readingMessage");

const readingEnding =
    document.getElementById("readingEnding");

const readingSignature =
    document.getElementById("readingSignature");

const replyTo =
    document.getElementById("replyTo");

const replyText =
    document.getElementById("replyText");

const replyEnding =
    document.getElementById("replyEnding");

const replySignature =
    document.getElementById("replySignature");

const replyStatus =
    document.getElementById("replyStatus");

const sendReply =
    document.getElementById("sendReply");


/* =========================================================
   SELECTED LETTER
========================================================= */

let selectedLetterIndex = null;


/* =========================================================
   GET LETTERS
========================================================= */

function getLetters() {

    try {

        return JSON.parse(
            localStorage.getItem("julietLetters")
        ) || [];

    } catch (error) {

        console.error(error);

        return [];
    }
}


/* =========================================================
   SHOW LETTER LIST
========================================================= */

function loadLetters() {

    if (!letterList) return;


    /* =====================================================
       GET ALL LETTERS
    ===================================================== */

    const allLetters = getLetters();


    /* =====================================================
       ⭐ ONLY SHOW UNANSWERED LETTERS
       
       Answered letters are kept in localStorage
       but disappear from the Secretary inbox.
    ===================================================== */

    const letters = allLetters.filter(
        letter => letter.status !== "answered"
    );


    letterList.innerHTML = "";


    /* =====================================================
       NO WAITING LETTERS
    ===================================================== */

    if (letters.length === 0) {

        letterList.innerHTML = `
            <div class="empty-letters">
                No letters are waiting yet.
            </div>
        `;

        if (letterTotal) {

            letterTotal.textContent =
                "0 letters";
        }

        return;
    }


    /* =====================================================
       TOTAL WAITING LETTERS
    ===================================================== */

    if (letterTotal) {

        letterTotal.textContent =
            `${letters.length} letters`;
    }


    /* =====================================================
       CREATE LETTER LIST
    ===================================================== */

    letters.forEach((letter) => {

        const item =
            document.createElement("button");


        item.type =
            "button";


        item.className =
            "selection-letter";


        /* =================================================
           PNG LETTER
        ================================================= */

        if (letter.png) {

            item.innerHTML = `
                <img
                    src="${letter.png}"
                    alt="Letter"
                >
            `;

        }


        /* =================================================
           TEXT LETTER
        ================================================= */

        else {

            item.innerHTML = `
                <div class="mini-paper">

                    <strong>
                        Dear Juliet,
                    </strong>

                    <p>
                        ${escapeHTML(
                            letter.content || ""
                        )}
                    </p>

                </div>
            `;
        }


        /* =================================================
           CLICK
           
           IMPORTANT:
           We pass the ORIGINAL letter index
           from allLetters.
        ================================================= */

        const originalIndex =
            allLetters.indexOf(letter);


        item.addEventListener(
            "click",
            () => selectLetter(originalIndex)
        );


        letterList.appendChild(item);

    });
}


/* =========================================================
   SELECT LETTER
========================================================= */

function selectLetter(index) {

    const letters =
        getLetters();


    const letter =
        letters[index];


    if (!letter) return;


    /* =====================================================
       SAVE SELECTED INDEX
    ===================================================== */

    selectedLetterIndex =
        index;


    /* =====================================================
       ACTIVE LETTER
    ===================================================== */

    document
        .querySelectorAll(".selection-letter")
        .forEach(item => {

            item.classList.remove(
                "selected"
            );

        });


    /*
       Because the displayed list only contains
       unanswered letters, find the selected
       element by comparing its original index.
    */

    const unansweredLetters =
        letters.filter(
            letter => letter.status !== "answered"
        );


    const visibleIndex =
        unansweredLetters.indexOf(letter);


    const selected =
        document.querySelector(
            `.selection-letter:nth-child(${visibleIndex + 1})`
        );


    if (selected) {

        selected.classList.add(
            "selected"
        );
    }


    /* =====================================================
       SHOW BIG PNG
    ===================================================== */

    if (
        letter.png &&
        readingPaper
    ) {

        readingPaper.innerHTML = `
            <img
                class="selected-letter-image"
                src="${letter.png}"
                alt="Selected letter"
            >
        `;


        readingPaper.classList.add(
            "showing-png"
        );

    }


    /* =====================================================
       FALLBACK TEXT
    ===================================================== */

    else {

        if (readingPaper) {

            readingPaper.classList.remove(
                "showing-png"
            );
        }


        if (readingTitle) {

            readingTitle.textContent =
                "Dear Juliet,";
        }


        if (readingMessage) {

            readingMessage.textContent =
                letter.content || "";
        }


        if (readingEnding) {

            readingEnding.textContent =
                letter.ending || "";
        }


        if (readingSignature) {

            readingSignature.textContent =
                letter.signature ||
                "Anonymous";
        }
    }


    /* =====================================================
       REPLY TO
    ===================================================== */

    if (replyTo) {

        replyTo.textContent =
            letter.signature ||
            "Anonymous";
    }


    /* =====================================================
       REPLY TEXT
    ===================================================== */

    if (replyText) {

        replyText.disabled =
            false;

        replyText.value =
            "";
    }


    /* =====================================================
       REPLY ENDING
    ===================================================== */

    if (replyEnding) {

        replyEnding.disabled =
            false;

        replyEnding.value =
            "";
    }


    /* =====================================================
       REPLY SIGNATURE
    ===================================================== */

    if (replySignature) {

        replySignature.disabled =
            false;

        replySignature.value =
            "";
    }


    /* =====================================================
       SEND BUTTON
    ===================================================== */

    if (sendReply) {

        sendReply.disabled =
            false;

        sendReply.textContent =
            "SEND REPLY";
    }


    /* =====================================================
       STATUS
    ===================================================== */

    if (replyStatus) {

        replyStatus.textContent =
            "Ready to reply.";
    }
}


/* =========================================================
   SEND REPLY
========================================================= */

if (sendReply) {

    sendReply.addEventListener(
        "click",
        function () {


            /* =============================================
               NO LETTER SELECTED
            ============================================= */

            if (
                selectedLetterIndex === null
            ) {

                return;
            }


            /* =============================================
               GET ALL LETTERS
            ============================================= */

            const letters =
                getLetters();


            /* =============================================
               GET SELECTED LETTER
            ============================================= */

            const letter =
                letters[selectedLetterIndex];


            if (!letter) return;


            /* =============================================
               SAVE REPLY TEXT
            ============================================= */

            letter.reply =
                replyText
                    ? replyText.value.trim()
                    : "";


            /* =============================================
               SAVE REPLY ENDING
            ============================================= */

            letter.replyEnding =
                replyEnding
                    ? replyEnding.value.trim()
                    : "";


            /* =============================================
               SAVE REPLY SIGNATURE
            ============================================= */

            letter.replySignature =
                replySignature
                    ? replySignature.value.trim()
                    : "";


            /* =============================================
               ⭐ MARK LETTER AS ANSWERED
               
               The letter is NOT deleted.
               
               It remains in localStorage as history.
            ============================================= */

            letter.status =
                "answered";


            /* =============================================
               SAVE EVERYTHING
            ============================================= */

            localStorage.setItem(
                "julietLetters",
                JSON.stringify(letters)
            );


            /* =============================================
               STATUS MESSAGE
            ============================================= */

            if (replyStatus) {

                replyStatus.textContent =
                    "Reply sent successfully.";
            }


            /* =============================================
               DISABLE REPLY BUTTON
            ============================================= */

            sendReply.textContent =
                "REPLY SENT";


            sendReply.disabled =
                true;


            /* =============================================
               DISABLE INPUTS
            ============================================= */

            if (replyText) {

                replyText.disabled =
                    true;
            }


            if (replyEnding) {

                replyEnding.disabled =
                    true;
            }


            if (replySignature) {

                replySignature.disabled =
                    true;
            }


            /* =============================================
               ⭐ REMOVE LETTER FROM SECRETARY INBOX
               
               We reload the list.
               Since the letter is now
               status = "answered",
               loadLetters() will not show it.
            ============================================= */

            selectedLetterIndex =
                null;


            loadLetters();


            /* =============================================
               CLEAR READING PAPER
            ============================================= */

            if (readingPaper) {

                readingPaper.innerHTML = "";

                readingPaper.classList.remove(
                    "showing-png"
                );
            }


            /* =============================================
               CLEAR READING INFORMATION
            ============================================= */

            if (readingTitle) {

                readingTitle.textContent =
                    "";
            }


            if (readingMessage) {

                readingMessage.textContent =
                    "";
            }


            if (readingEnding) {

                readingEnding.textContent =
                    "";
            }


            if (readingSignature) {

                readingSignature.textContent =
                    "";
            }


            /* =============================================
               CLEAR REPLY TO
            ============================================= */

            if (replyTo) {

                replyTo.textContent =
                    "";
            }


            /* =============================================
               CLEAR REPLY INPUTS
            ============================================= */

            if (replyText) {

                replyText.value =
                    "";
            }


            if (replyEnding) {

                replyEnding.value =
                    "";
            }


            if (replySignature) {

                replySignature.value =
                    "";
            }

        }
    );
}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;
}


/* =========================================================
   INIT
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadLetters();

    }
);