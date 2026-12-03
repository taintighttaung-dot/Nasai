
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
    onValue,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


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


function isAdmin(user) {

    return user && user.uid === ADMIN_UID;

}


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


function requireLogin(callback) {

    return onAuthStateChanged(
        auth,
        function(user) {

            if (!isAdmin(user)) {

                window.location.replace(
                    "login.html"
                );

                return;

            }

            if (callback) {

                callback(user);

            }

        }
    );

}


async function logout() {

    await signOut(auth);

    window.location.replace(
        "login.html"
    );

}


async function saveStudent(studentData) {

    if (!isAdmin(auth.currentUser)) {

        throw new Error(
            "Login ပြန်ဝင်ပေးပါ။"
        );

    }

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


function listenStudents(callback, onError) {

    return onValue(

        ref(db, STUDENTS_PATH),

        function(snapshot) {

            const students = [];

            snapshot.forEach(function(child) {

                students.push({

                    ...child.val(),

                    id: child.key

                });

            });

            callback(students);

        },

        onError

    );

}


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
    listenStudents,

    onAuthStateChanged

};
