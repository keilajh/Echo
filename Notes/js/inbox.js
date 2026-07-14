import { supabase } from "./supabase.js";


const messagesContainer =
document.getElementById("messagesContainer");





async function loadMessages(){



const {

data:{user}

}=await supabase.auth.getUser();





if(!user){

window.location.href="login.html";

return;

}






const {data:messages,error}=await supabase

.from("messages")

.select("*")

.eq("receiver_id",user.id)

.order(
"created_at",
{
ascending:false
}
);





if(error){

console.log(error);

messagesContainer.innerHTML=

"Could not load messages";

return;

}







messagesContainer.innerHTML="";






if(messages.length===0){


messagesContainer.innerHTML=

"No messages yet 💌";


return;


}






for(const message of messages){





await supabase

.from("messages")

.update({

read:true

})

.eq(
"id",
message.id
);







let name="Anonymous";

let photo="assets/default.png";





if(message.sender_id){



const {data:sender}=await supabase

.from("profiles")

.select("*")

.eq(
"id",
message.sender_id
)

.single();





if(message.sender_type==="normal"){


name =
sender?.display_name || "User";


photo =
sender?.avatar_url || "assets/default.png";


}





if(message.sender_type==="nickname"){


name =
message.nickname || "Mystery";


}





}









messagesContainer.innerHTML += `



<div class="message-card">



<div class="sender">


<img src="${photo}">


<div>


<h3>

${name}

</h3>



</div>


</div>







<p class="message-text">

${message.content}

</p>







<div class="reactions">


<button onclick="reactMessage('${message.id}','❤️')">

❤️

</button>



<button onclick="reactMessage('${message.id}','😂')">

😂

</button>



<button onclick="reactMessage('${message.id}','👍')">

👍

</button>



</div>







<textarea

id="reply-${message.id}"

placeholder="Reply...">

</textarea>





<button onclick="replyMessage('${message.id}')">

Send Reply 💌

</button>





<div id="replies-${message.id}">

</div>






</div>



`;



loadReplies(message.id);



}



}









window.replyMessage = async function(id){



const box =
document.getElementById(
"reply-"+id
);



const text =
box.value.trim();





if(!text)return;






const {

data:{user}

}=await supabase.auth.getUser();






await supabase

.from("message_replies")

.insert({

message_id:id,

sender_id:user.id,

content:text

});






box.value="";



loadReplies(id);



};









async function loadReplies(id){



const {data}=await supabase

.from("message_replies")

.select("*")

.eq(
"message_id",
id
)

.order(
"created_at",
{
ascending:true
}
);





const box =
document.getElementById(
"replies-"+id
);



if(!box)return;





box.innerHTML="";





data?.forEach(reply=>{


box.innerHTML += `

<p class="reply">

${reply.content}

</p>

`;



});



}








window.reactMessage = async function(id,reaction){



const {

data:{user}

}=await supabase.auth.getUser();





await supabase

.from("message_reactions")

.insert({

message_id:id,

user_id:user.id,

reaction:reaction

});



};






loadMessages();