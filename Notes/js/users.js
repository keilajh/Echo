import { supabase } from "./supabase.js";


const onlineUsersList =
document.getElementById("onlineUsersList");


const searchUsers =
document.getElementById("searchUsers");


let onlineUsers = [];



// LOAD ONLINE USERS

async function loadOnlineUsers(){


const {data,error}=await supabase

.from("profiles")

.select("*")

.eq("online",true);



if(error){

console.log(error);

return;

}



onlineUsers = data;


displayUsers(data);


}






// DISPLAY USERS

function displayUsers(users){


onlineUsersList.innerHTML="";



if(users.length === 0){

onlineUsersList.innerHTML = `

<div class="empty-users">

No users are online right now 💤

</div>

`;

return;

}





users.forEach(user=>{


onlineUsersList.innerHTML += `


<div class="online-user"
onclick="viewProfile('${user.username}')">


<img src="${user.avatar_url || 'assets/default.png'}">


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






// SEARCH

if(searchUsers){

searchUsers.addEventListener(
"input",
()=>{


const text =
searchUsers.value.toLowerCase();



const filtered =
onlineUsers.filter(user=>

(user.username || "")
.toLowerCase()
.includes(text)

||

(user.display_name || "")
.toLowerCase()
.includes(text)


);



displayUsers(filtered);


});

}







// OPEN PROFILE

window.viewProfile=function(username){


localStorage.setItem(
"viewingUser",
username
);


window.location.href="profile.html";


};





window.goBack=function(){

window.location.href="dashboard.html";

};






loadOnlineUsers();




// REAL TIME UPDATE

supabase

.channel("online-users")

.on(

"postgres_changes",

{

event:"*",

schema:"public",

table:"profiles"

},

()=>{

loadOnlineUsers();

}

)

.subscribe();