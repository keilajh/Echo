import { supabase } from "./supabase.js";


// =============================
// ELEMENTS
// =============================

const profilePhoto =
document.getElementById("profilePhoto");

const profileBanner =
document.getElementById("profileBanner");

const profileName =
document.getElementById("profileName");

const profileUsername =
document.getElementById("profileUsername");

const profileRole =
document.getElementById("profileRole");

const verifiedBadge =
document.getElementById("verifiedBadge");

const profileBio =
document.getElementById("profileBio");

const userPosts =
document.getElementById("userPosts");

const postCount =
document.getElementById("postCount");

const followersCount =
document.getElementById("followersCount");

const followingCount =
document.getElementById("followingCount");

const followBtn =
document.getElementById("followBtn");





let viewingProfileId = null;







// =============================
// LOAD PROFILE
// =============================


async function loadProfile(){



const username =
localStorage.getItem("viewingUser");



if(!username){

window.location.href="dashboard.html";

return;

}





const {data:profile,error}=await supabase

.from("profiles")

.select("*")

.eq(
"username",
username
)

.single();





if(error){

console.log(error);

return;

}





viewingProfileId = profile.id;



displayProfile(profile);


loadPosts(profile.id);


loadFollow(profile.id);


loadFollowStats(profile.id);



}









// =============================
// DISPLAY PROFILE
// =============================


function displayProfile(profile){



profileName.innerText =
profile.display_name || "User";



profileUsername.innerText =
"@" + profile.username;






profilePhoto.src =
profile.avatar_url ||
"assets/default.png";





profileBanner.src =
profile.banner_url ||
"assets/default-banner.png";







if(profile.role==="admin"){


profileRole.innerText="👑 Admin";


}



else if(profile.role==="moderator"){


profileRole.innerText="🛡 Moderator";


}



else{


profileRole.innerText="👤 User";


}






if(

profile.role==="admin"

||

profile.role==="moderator"

){


verifiedBadge.innerHTML=`

<span class="verified-badge">

✓

</span>

`;

}



profileBio.innerText =
profile.bio ||
"No bio yet.";

}





// =============================
// POSTS
// =============================


async function loadPosts(id){



const {data,error}=await supabase

.from("posts")

.select("*")

.eq(
"user_id",
id
)

.order(
"created_at",
{
ascending:false
}
);





if(error){

console.log(error);

return;

}





userPosts.innerHTML="";





data.forEach(post=>{


userPosts.innerHTML += `

<div class="profile-post">

<p>

${post.content}

</p>

</div>

`;



});



postCount.innerText =
data.length;



}









// =============================
// FOLLOW BUTTON
// =============================


async function loadFollow(profileId){



const {

data:{user}

}=await supabase.auth.getUser();





if(!user)return;





if(user.id===profileId){


followBtn.style.display="none";


return;


}






const {data:existing}=await supabase

.from("follows")

.select("*")

.eq(
"follower_id",
user.id
)

.eq(
"following_id",
profileId
)

.maybeSingle();







if(existing){


followBtn.innerText="✓ Following";


followBtn.classList.add(
"following"
);


}

else{


followBtn.innerText="➕ Follow";


}








followBtn.onclick = async()=>{



const {

data:current

}=await supabase

.from("follows")

.select("*")

.eq(
"follower_id",
user.id
)

.eq(
"following_id",
profileId
)

.maybeSingle();








if(current){



await supabase

.from("follows")

.delete()

.eq(
"id",
current.id
);





followBtn.innerText="➕ Follow";


followBtn.classList.remove(
"following"
);



}






else{



await supabase

.from("follows")

.insert({

follower_id:user.id,

following_id:profileId

});





followBtn.innerText="✓ Following";


followBtn.classList.add(
"following"
);



}





// UPDATE NUMBERS

loadFollowStats(profileId);



};



}









// =============================
// FOLLOW NUMBERS FIX
// =============================


async function loadFollowStats(id){



const {count:followers}=await supabase

.from("follows")

.select(
"*",
{
count:"exact",
head:true
}

)

.eq(
"following_id",
id
);







const {count:following}=await supabase

.from("follows")

.select(
"*",
{
count:"exact",
head:true
}

)

.eq(
"follower_id",
id
);







followersCount.innerText =
followers || 0;





followingCount.innerText =
following || 0;



}









// =============================
// MESSAGE POPUP
// =============================


window.openMessageBox=function(){


document.getElementById(
"messagePopup"
).style.display="block";


};





window.closeMessageBox=function(){


document.getElementById(
"messagePopup"
).style.display="none";


};









// =============================
// SEND MESSAGE
// =============================


window.sendMessage=async function(){



const text =
document.getElementById(
"messageText"
)
.value
.trim();





if(!text)return;






const {

data:{user}

}=await supabase.auth.getUser();





const mode =
document.querySelector(
'input[name="messageMode"]:checked'
)
.value;





let nickname=null;





if(mode==="nickname"){



const names=[

"Sunny",

"Moon",

"Star",

"Echo",

"Cloud"

];



nickname =
names[
Math.floor(
Math.random()*names.length
)
];


}







const {error}=await supabase

.from("messages")

.insert({

sender_id:user.id,

receiver_id:viewingProfileId,

content:text,

sender_type:mode,

nickname:nickname,

read:false

});







if(error){

alert(error.message);

return;

}







alert("Message sent 💌");



closeMessageBox();



};







loadProfile();