import { supabase } from "./supabase.js";


const loginBtn = document.getElementById("loginBtn");


loginBtn.addEventListener("click", async () => {


    const email = document
    .getElementById("email")
    .value
    .trim();


    const password = document
    .getElementById("password")
    .value
    .trim();



    if(!email || !password){

        alert("Enter email and password");

        return;

    }




    const {data, error} = await supabase.auth.signInWithPassword({

        email: email,

        password: password

    });





    if(error){

        alert(error.message);

        console.log(error);

        return;

    }




    const user = data.user;


    console.log("AUTH USER:", user.id);





    const {data:profile, error:profileError} = await supabase

    .from("profiles")

    .select("*")

    .eq("id", user.id)

    .single();





    console.log("PROFILE:", profile);





    if(profileError){

        alert("Profile error: " + profileError.message);

        return;

    }






    if(profile.role === "admin"){

        alert("Welcome Admin 👑");

        window.location.href = "admin.html";


    } else {


        alert("Welcome User 💌");

        window.location.href = "dashboard.html";


    }



});