import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";

import {
    getFirestore,
    collection,
    query,
    where,
    getDocs
}
from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut
}
from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";


import {
    recordFailedLoginAttempt
}
from "./js/security/securityAttempts.js";
// ============================================
// FIREBASE CONFIG
// ============================================

const firebaseConfig = {
    apiKey: "AIzaSyBQZREq5abr_oLzt6ksMGb-1jhlnKc92pU",
    authDomain: "priyanshu-roadlines-pod.firebaseapp.com",
    projectId: "priyanshu-roadlines-pod",
    storageBucket: "priyanshu-roadlines-pod.firebasestorage.app",
    messagingSenderId: "735411516260",
    appId: "1:735411516260:web:397d6a80141f032c0a0071"
};


const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

// ============================================
// OPERATOR LOGIN
// ============================================

document
    .getElementById("verifyBtn")
    .addEventListener("click", verifyOperator);

async function verifyOperator() {

    const mobile =
        document.getElementById("mobile").value.trim();

    const fullname =
        document.getElementById("fullname").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const uniqueCode =
        document.getElementById("uniqueCode").value.trim();

    const password = uniqueCode;

    let firebaseUser = null;

    try {
        const credential =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

        firebaseUser = credential.user;
    } catch {
        try {
            await recordFailedLoginAttempt({
                loginType: "operator",
                email: email,
                mobile: mobile,
                fullname: fullname
            });
        } catch {
            // Keep technical security-module errors out of console
        }

        alert("Invalid User");
        return;
    }

    let found = false;
    let operatorRole = "";
    let operatorName = "";
    let operatorDesignation = "";

    try {
        const operatorQuery = query(
            collection(db, "operators"),
            where("authUid", "==", firebaseUser.uid)
        );

        const snap = await getDocs(operatorQuery);

        snap.forEach((docItem) => {
            const data = docItem.data();

            if (
                data.mobile === mobile &&
                data.fullName === fullname &&
                data.email === email &&
                data.uniqueCode === uniqueCode &&
                data.active === true &&
                data.authUid === firebaseUser.uid
            ) {
                found = true;
                operatorRole = data.role;
                operatorName = data.fullName;
                operatorDesignation = data.designation;
            }
        });
    } catch {
        found = false;
    }

    if (!found) {
        await signOut(auth);

        try {
            await recordFailedLoginAttempt({
                loginType: "operator",
                email: email,
                mobile: mobile,
                fullname: fullname
            });
        } catch {
            // Keep technical security-module errors out of console
        }

        alert("Invalid User");
        return;
    }

    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("role", operatorRole);
    localStorage.setItem("name", operatorName);
    localStorage.setItem("designation", operatorDesignation);
    localStorage.setItem("email", email);

    if (operatorRole === "staff") {
        alert("Staff Verified Successfully");
    } else if (operatorRole === "admin") {
        alert("Administrator Login Successfully");
    } else {
        await signOut(auth);
        localStorage.clear();
        alert("Invalid User");
        return;
    }

    window.location.href = "index.html";
}



 
