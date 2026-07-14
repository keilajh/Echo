import { supabase } from "./supabase.js";


// =================================
// LOAD DASHBOARD PROFILE
// =================================

async function loadDashboardProfile(){


const {
data:{user},
error:userError

}=await supabase.auth.getUser();



if(userError || !user){

window.location.href="login.html";

return;

}





const {data:profile,error}=await supabase

.from("profiles")

.select("*")

.eq("id",user.id)

.single();





if(error){

console.log(error);

return;

}





console.log("PROFILE:",profile);






// NAME

const userName =
document.getElementById("userName");



if(userName){

userName.innerText =
profile.display_name || "User";

}







// USERNAME

const userTag =
document.getElementById("userTag");



if(userTag){

userTag.innerText =
"@" + profile.username;

}








// PHOTO

const userPhoto =
document.getElementById("userPhoto");



if(userPhoto && profile.avatar_url){


userPhoto.src =
profile.avatar_url;


}








// ADMIN BUTTON


const adminBtn =
document.getElementById("adminBtn");



if(adminBtn){


if(

profile.role === "admin"

||

profile.role === "moderator"

){


adminBtn.style.display="block";


}

else{


adminBtn.style.display="none";


}



}



}






loadDashboardProfile();









// =================================
// ADMIN PAGE
// =================================


window.goAdmin=function(){


window.location.href="admin.html";


};









// =================================
// NAVIGATION
// =================================


window.settings=function(){


window.location.href="settings.html";


};





window.users=function(){


window.location.href="users.html";


};





window.messages=function(){


window.location.href="inbox.html";


};











// =================================
// PROFILE
// =================================


window.profile=async function(){



const {

data:{user}

}=await supabase.auth.getUser();




if(!user)return;





const {data:profile,error}=await supabase

.from("profiles")

.select("username")

.eq("id",user.id)

.single();





if(error){

console.log(error);

return;

}





localStorage.setItem(

"viewingUser",

profile.username

);




window.location.href="profile.html";



};









// =================================
// LOGOUT
// =================================


window.logout=async function(){


await supabase.auth.signOut();


window.location.href="login.html";


};









// =================================
// ONLINE USERS
// =================================


async function loadOnlineUsers(){



const box =
document.getElementById("onlineUsers");



if(!box)return;






const {data,error}=await supabase

.from("profiles")

.select("*")

.eq("online",true)

.limit(10);





if(error){

console.log(error);

return;

}





box.innerHTML="";






if(data.length===0){


box.innerHTML=
"No users online";


return;


}






data.forEach(user=>{


box.innerHTML += `


<div class="online-user">


<img src="${
user.avatar_url ||
"assets/default.png"
}">



<div>


<b>

${user.display_name || "User"}

</b>



<p>

@${user.username}

</p>



</div>




<span>

🟢

</span>



</div>


`;



});



}







loadOnlineUsers();









// =================================
// UNREAD MESSAGE BADGE
// =================================


async function loadUnreadMessages(){



const {

data:{user}

}=await supabase.auth.getUser();





if(!user)return;






const {data,error}=await supabase

.from("messages")

.select("id")

.eq(
"receiver_id",
user.id
)

.eq(
"read",
false
);






if(error){

console.log(error);

return;

}






const badge =
document.getElementById("unreadBadge");





if(!badge)return;






if(data.length > 0){


badge.style.display="flex";


badge.innerText =
data.length;


}

else{


badge.style.display="none";


}



}






loadUnreadMessages();