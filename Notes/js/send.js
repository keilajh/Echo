import { supabase } from "./supabase.js";



const receiverId =

localStorage.getItem("receiverId");



const receiverUsername =

localStorage.getItem("viewingUser");





document.getElementById("receiverName").innerText =

"Sending to @" + receiverUsername;








document
.getElementById("sendBtn")
.onclick = async()=>{



const message =

document
.getElementById("message")
.value.trim();




const anonymous =

document
.getElementById("anonymous")
.checked;






if(!message){


alert("Write a message 💌");

return;


}





if(!receiverId){


alert("No user selected");


return;


}







const {

data:{
user

},

error:userError


}= await supabase.auth.getUser();





if(userError || !user){


alert("Please login again");


return;


}








const {error}=

await supabase

.from("messages")

.insert({


sender_id:user.id,


receiver_id:receiverId,


message:message,


anonymous:anonymous



});








if(error){


console.log(error);


alert(error.message);


return;


}






alert("Message sent 💗");



window.location.href="dashboard.html";



};