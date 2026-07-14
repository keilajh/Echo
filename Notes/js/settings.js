import { supabase } from "./supabase.js";


// ============================
// CURRENT USER
// ============================

let currentUser = null;



async function getUser(){

const {
data:{user}
}=await supabase.auth.getUser();


if(!user){

window.location.href="login.html";

return;

}


currentUser=user;


loadSettings();


}


getUser();






// ============================
// LOAD SETTINGS
// ============================


async function loadSettings(){


const {data:profile,error}=await supabase

.from("profiles")

.select("*")

.eq("id",currentUser.id)

.single();



if(error){

console.log(error);

return;

}





document.getElementById("displayName").value =
profile.display_name || "";



document.getElementById("bio").value =
profile.bio || "";



document.getElementById("previewPhoto").src =
profile.avatar_url ||
"assets/default.png";



document.getElementById("previewBanner").src =
profile.banner_url ||
"assets/default-banner.png";



}








// ============================
// IMAGE PREVIEW
// ============================


document.getElementById("photoInput")
.addEventListener("change",function(){


const file=this.files[0];


if(file){

document.getElementById("previewPhoto").src =
URL.createObjectURL(file);

}


});





document.getElementById("bannerInput")
.addEventListener("change",function(){


const file=this.files[0];


if(file){

document.getElementById("previewBanner").src =
URL.createObjectURL(file);

}


});








// ============================
// UPLOAD IMAGE
// ============================


async function uploadImage(file,path){


const {error}=await supabase.storage

.from("avatars")

.upload(

path,

file,

{

upsert:true

}

);



if(error){

console.log(error);

return null;

}



const {data}=supabase.storage

.from("avatars")

.getPublicUrl(path);



return data.publicUrl;


}








// ============================
// SAVE PROFILE
// ============================


window.saveProfile = async function(){



let avatarURL=null;

let bannerURL=null;



const photo =
document.getElementById("photoInput")
.files[0];



const banner =
document.getElementById("bannerInput")
.files[0];





if(photo){

avatarURL =
await uploadImage(

photo,

"profiles/"+currentUser.id+"/avatar"

);

}





if(banner){

bannerURL =
await uploadImage(

banner,

"profiles/"+currentUser.id+"/banner"

);

}







let updates={


display_name:

document.getElementById("displayName").value,


bio:

document.getElementById("bio").value

};




if(avatarURL){

updates.avatar_url=avatarURL;

}



if(bannerURL){

updates.banner_url=bannerURL;

}






const {error}=await supabase

.from("profiles")

.update(updates)

.eq("id",currentUser.id);





if(error){

alert(error.message);

return;

}



alert("Profile updated 💗");


};








// ============================
// PRIVACY
// ============================


document

.getElementById("allowMessages")

.addEventListener("change",savePrivacy);



document

.getElementById("showOnline")

.addEventListener("change",savePrivacy);



document

.getElementById("allowAnonymous")

.addEventListener("change",savePrivacy);





async function savePrivacy(){


const settings={


allow_messages:

document.getElementById("allowMessages").checked,


show_online:

document.getElementById("showOnline").checked,


allow_anonymous:

document.getElementById("allowAnonymous").checked


};





await supabase

.from("profiles")

.update({

privacy:settings

})

.eq("id",currentUser.id);



}








// ============================
// REPORT SYSTEM
// ============================


window.openReport=function(){


document.getElementById("reportPopup")
.style.display="flex";


};




window.closeReport=function(){


document.getElementById("reportPopup")
.style.display="none";


};







window.submitReport=async function(){


const username =

document.getElementById("reportUsername")
.value
.replace("@","")
.trim();



const reason =

document.getElementById("reportReason")
.value;




const details =

document.getElementById("reportDetails")
.value;





const {data:reported}=await supabase

.from("profiles")

.select("id")

.eq("username",username)

.single();





if(!reported){


alert("User not found");

return;


}







const {error}=await supabase

.from("reports")

.insert({


reporter_id:currentUser.id,


reported_user_id:reported.id,


reason:reason,


description:details,


status:"Pending"



});







if(error){

alert(error.message);

return;

}



alert("Report sent to admins 🚨");


closeReport();


};








// ============================
// SECURITY
// ============================


window.changePassword=function(){


alert(

"Password reset email will be sent."

);


supabase.auth.resetPasswordForEmail(

currentUser.email

);


};






window.securitySessions=function(){


alert(

"Security sessions coming soon."

);


};









// ============================
// LOGOUT
// ============================


window.logout=async function(){


await supabase.auth.signOut();


window.location.href="login.html";


};