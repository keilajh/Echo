import { supabase } from "./supabase.js";



const signupBtn = 
document.getElementById("signupBtn");





signupBtn.addEventListener(
"click",
async()=>{



const name =

document.getElementById("name").value.trim();



const username =

document.getElementById("username").value.trim();



const email =

document.getElementById("email").value.trim();



const password =

document.getElementById("password").value.trim();






if(
!name ||
!username ||
!email ||
!password
){

alert("Please fill in all fields");

return;

}








// Create account in Supabase Auth


const {

data,

error

}= await supabase.auth.signUp({

email:email,

password:password

});







if(error){

alert(error.message);

console.log(error);

return;

}






const user = data.user;





if(!user){

alert(
"Check your email to confirm your account"
);

return;

}







// Create profile row


const {

error:profileError

}= await supabase

.from("profiles")

.insert({


id:user.id,


display_name:name,


username:username,


bio:"Welcome to Echo 💌",


avatar_url:"assets/default.png",


online:true,


last_seen:new Date()


});






if(profileError){

alert(profileError.message);

console.log(profileError);

return;

}






alert("Account created 💗");



window.location.href="dashboard.html";



});