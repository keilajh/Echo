import { supabase } from "./supabase.js";


// ===============================
// ELEMENTS
// ===============================

const adminAvatar = document.getElementById("adminAvatar");
const adminName = document.getElementById("adminName");
const adminUsername = document.getElementById("adminUsername");


const totalUsers = document.getElementById("totalUsers");
const totalPosts = document.getElementById("totalPosts");
const onlineUsers = document.getElementById("onlineUsers");
const blockedUsers = document.getElementById("blockedUsers");


const usersContainer = document.getElementById("usersContainer");
const searchUser = document.getElementById("searchUser");



let usersList = [];


async function checkAdmin(){

    const {
        data:{user},
        error:userError
    } = await supabase.auth.getUser();


    if(userError || !user){

        console.log("No logged in user");

        window.location.href="login.html";

        return;

    }



    const {data:profile,error}=await supabase

    .from("profiles")

    .select("display_name,username,avatar_url,role")

    .eq("id",user.id)

    .single();



    console.log("AUTH USER:", user.id);

    console.log("PROFILE:", profile);



    if(error){

        console.log(error);

        return;

    }



    if(profile.role !== "admin"){

        alert(
        "Access denied. Current role: "
        + profile.role
        );


        window.location.href="dashboard.html";

        return;

    }



    loadAdminProfile(profile);

}





// ===============================
// LOAD ADMIN PROFILE
// ===============================

function loadAdminProfile(profile){



adminName.innerText =
profile.display_name;



adminUsername.innerText =
"@" + profile.username;



if(profile.avatar_url){


adminAvatar.src =
profile.avatar_url;


}



}





// ===============================
// LOAD STATISTICS
// ===============================

async function loadStats(){



const {count:userCount}=await supabase

.from("profiles")

.select("*",
{
count:"exact",
head:true
});


totalUsers.innerText =
userCount || 0;





const {count:postCount}=await supabase

.from("posts")

.select("*",
{
count:"exact",
head:true
});


totalPosts.innerText =
postCount || 0;






const {count:blockCount}=await supabase

.from("profiles")

.select("*",
{
count:"exact",
head:true
})

.eq("blocked",true);



blockedUsers.innerText =
blockCount || 0;





const {count:onlineCount}=await supabase

.from("profiles")

.select("*",
{
count:"exact",
head:true
})

.eq("online",true);



onlineUsers.innerText =
onlineCount || 0;



}







// ===============================
// LOAD USERS
// ===============================

async function loadUsers(){



const {data,error}=await supabase

.from("profiles")

.select("*")

.order("username");





if(error){

console.log(error);

return;

}



usersList=data;


displayUsers(data);


}







// ===============================
// DISPLAY USERS
// ===============================

function displayUsers(users){



usersContainer.innerHTML="";



users.forEach(user=>{


usersContainer.innerHTML += `


<div class="user-card">


<img src="${user.avatar_url || 'assets/default.png'}">



<h3>

${user.display_name}

</h3>



<p>

@${user.username}

</p>



<p>

Role: ${user.role}

</p>



<div class="user-buttons">


<button onclick="toggleModerator('${user.id}','${user.role}')">

🛡 Role

</button>



<button onclick="toggleBlock('${user.id}',${user.blocked})">

${user.blocked ? "✅ Unblock" : "🚫 Block"}

</button>



</div>


</div>


`;


});



}







// ===============================
// SEARCH USERS
// ===============================


if(searchUser){


searchUser.addEventListener(
"input",
()=>{


const value =
searchUser.value.toLowerCase();



const filtered =
usersList.filter(user=>

user.username
.toLowerCase()
.includes(value)

||
user.display_name
.toLowerCase()
.includes(value)


);



displayUsers(filtered);



});


}





// START

checkAdmin();

loadStats();

loadUsers();
// ===============================
// CHANGE USER ROLE
// ===============================


window.toggleModerator = async (id, role)=>{


let newRole;


if(role === "moderator"){

newRole = "user";

}
else{

newRole = "moderator";

}




const {error}=await supabase

.from("profiles")

.update({

role:newRole

})

.eq("id",id);





if(error){

alert(error.message);

return;

}



alert("Role updated!");


createLog(
"Changed user role to " + newRole,
id
);

};





// ===============================
// BLOCK / UNBLOCK USER
// ===============================


window.toggleBlock = async(id, blocked)=>{


const {error}=await supabase

.from("profiles")

.update({

blocked:!blocked

})

.eq("id",id);





if(error){

alert(error.message);

return;

}



alert(
blocked 
? "User unblocked"
: "User blocked"
);


createLog(
blocked 
? "Unblocked user"
: "Blocked user",
id
);



loadUsers();


};






// ===============================
// AWARD BADGE
// ===============================


window.awardBadge = async()=>{


const username =

document.getElementById(
"badgeUsername"
).value;



const badge =

document.getElementById(
"badgeSelect"
).value;





if(!username){

alert("Enter username");

return;

}






const {data:user,error:userError}=await supabase

.from("profiles")

.select("id")

.eq("username",username)

.single();





if(userError || !user){

alert("User not found");

return;

}







const {error}=await supabase

.from("badges")

.insert({

user_id:user.id,

badge_name:badge

});






if(error){

alert(error.message);

return;

}




alert("Badge awarded 🏅");



};








// ===============================
// SEND ANNOUNCEMENT
// ===============================


window.sendAnnouncement = async()=>{



const title =

document.getElementById(
"announcementTitle"
).value;



const message =

document.getElementById(
"announcementMessage"
).value;






if(!title || !message){

alert("Fill everything");

return;

}






const {error}=await supabase

.from("announcements")

.insert({

title:title,

message:message

});





if(error){

alert(error.message);

return;

}




alert("Announcement sent 📢");



document.getElementById(
"announcementTitle"
).value="";



document.getElementById(
"announcementMessage"
).value="";



};
// ===============================
// ADMIN LOG
// ===============================

async function createLog(action,targetUser=null){


const {
data:{user}
}=await supabase.auth.getUser();



await supabase

.from("admin_logs")

.insert({

admin_id:user.id,

action:action,

target_user:targetUser

});


}
// ===============================
// LOAD REPORTS
// ===============================


async function loadReports(){


const box =
document.getElementById(
"reportsContainer"
);



const {data,error}=await supabase

.from("reports")

.select(`
*,
profiles(
username
)
`)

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





box.innerHTML="";



if(data.length===0){

box.innerHTML =
"No reports yet.";

return;

}





data.forEach(report=>{


box.innerHTML += `


<div class="report-card">


<h3>

🚨 Report

</h3>


<p>

User:
@${report.profiles.username}

</p>



<p>

Reason:
${report.reason}

</p>



<button onclick="deleteReport('${report.id}')">

Dismiss

</button>


</div>


`;



});



}
// ===============================
// DELETE REPORT
// ===============================


window.deleteReport = async(id)=>{


await supabase

.from("reports")

.delete()

.eq("id",id);



loadReports();


};
async function loadAnnouncements(){


const {data}=await supabase

.from("announcements")

.select("*")

.order(
"created_at",
{
ascending:false
}
);


console.log(data);


}
loadReports();

loadAnnouncements();