
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    push,
    set,
    get,
    remove,
    runTransaction,
    onValue,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


/* FIREBASE CONFIGURATION */

const firebaseConfig = {

    apiKey: "AIzaSyC7V4eUhtn4UAJtTOMEmrDyGGIgM1JwFsQ",

    authDomain: "chat-lessons.firebaseapp.com",

    databaseURL: "https://chat-lessons-default-rtdb.asia-southeast1.firebasedatabase.app/",

    projectId: "chat-lessons",

    storageBucket: "chat-lessons.firebasestorage.app",

    messagingSenderId: "247775934250",

    appId: "1:247775934250:web:3cb9541914f7773dd31053",

    measurementId: "G-T07R81ET6H"

};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getDatabase(app);

const ADMIN_UID =
    "OrmwFLpJrEfyr1cS8asvk3AOz2q1";

const STUDENTS_PATH =
    "sak_office/students";


/* ADMIN SECURITY */

function isAdmin(user) {

    return !!user && user.uid === ADMIN_UID;

}

function checkAdmin() {

    if (!isAdmin(auth.currentUser)) {

        throw new Error(
            "အသုံးပြုခွင့်မရှိပါ။ Login ပြန်ဝင်ပါ။"
        );

    }

}

function getStudentRef(id) {

    if (
        typeof id !== "string" ||
        !/^[A-Za-z0-9_-]+$/.test(id)
    ) {

        throw new Error("Invalid Student ID");

    }

    return ref(db, STUDENTS_PATH + "/" + id);

}


/* LOGIN */

async function login(email, password) {

    const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    if (!isAdmin(result.user)) {

        await signOut(auth);

        throw new Error(
            "ဤ Account ကို အသုံးပြုခွင့်မရှိပါ။"
        );

    }

    return result.user;

}


/* LOGIN PROTECTION */

function requireLogin(callback) {

    return onAuthStateChanged(auth, user => {

        if (!isAdmin(user)) {

            document.body.style.visibility = "hidden";

            window.location.replace("login.html");

            return;

        }

        if (callback) {

            callback(user);

        }

    });

}


/* LOGOUT */

async function logout() {

    await signOut(auth);

    window.location.replace("login.html");

}


/* SAVE NEW STUDENT */

async function saveStudent(studentData) {

    checkAdmin();

    const studentRef = push(
        ref(db, STUDENTS_PATH)
    );

    const record = {

        ...studentData,

        id: studentRef.key,

        createdAt: serverTimestamp(),

        createdBy: auth.currentUser.uid

    };

    await set(studentRef, record);

    return studentRef.key;

}


/* GET STUDENT */

async function getStudent(studentId) {

    checkAdmin();

    const snapshot = await get(
        getStudentRef(studentId)
    );

    if (!snapshot.exists()) {

        return null;

    }

    return {

        ...snapshot.val(),

        id: snapshot.key

    };

}


/* UPDATE STUDENT */

async function updateStudent(
    studentId,
    studentData
) {

    checkAdmin();

    const studentRef =
        getStudentRef(studentId);

    const existing = await get(studentRef);

    if (!existing.exists()) {

        throw new Error(
            "ပြင်ဆင်မည့် ကျောင်းသားစာရင်း မရှိတော့ပါ။"
        );

    }

    checkAdmin();

    const uid = auth.currentUser.uid;

    const result = await runTransaction(

        studentRef,

        current => {

            if (current === null) {

                return null;

            }

            return {

                ...current,

                ...studentData,

                id: studentId,

                createdAt: current.createdAt || 0,

                createdBy: current.createdBy || uid,

                updatedAt: serverTimestamp(),

                updatedBy: uid

            };

        },

        {
            applyLocally: false
        }

    );

    if (
        !result.committed ||
        !result.snapshot.exists()
    ) {

        throw new Error(
            "ကျောင်းသားစာရင်း မရှိတော့ပါ။"
        );

    }

    return studentId;

}


/* DELETE STUDENT */

async function deleteStudent(studentId) {

    checkAdmin();

    await remove(
        getStudentRef(studentId)
    );

}


/* REALTIME STUDENT LIST */

function listenStudents(callback, onError) {

    checkAdmin();

    return onValue(

        ref(db, STUDENTS_PATH),

        snapshot => {

            const students = [];

            snapshot.forEach(child => {

                const value = child.val();

                if (
                    value &&
                    typeof value === "object"
                ) {

                    students.push({

                        ...value,

                        id: child.key

                    });

                }

            });

            callback(students);

        },

        onError

    );

}


/* EXPORT FUNCTIONS */

export {

    app,
    auth,
    db,

    ADMIN_UID,
    isAdmin,

    login,
    logout,
    requireLogin,

    saveStudent,
    getStudent,
    updateStudent,
    deleteStudent,
    listenStudents,

    onAuthStateChanged

};
