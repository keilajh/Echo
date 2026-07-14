import { supabase } from "./supabase.js";

const feedPosts = document.getElementById("feedPosts");
const postText = document.getElementById("postText");



// ==========================
// CREATE POST
// ==========================

window.createPost = async function(){

    const content = postText.value.trim();


    if(!content){

        alert("Write something first 💭");

        return;

    }



    const {
        data:{user}
    } = await supabase.auth.getUser();



    if(!user){

        window.location.href="login.html";

        return;

    }




    const {error}=await supabase

    .from("posts")

    .insert({

        user_id:user.id,

        content:content

    });




    if(error){

        console.log(error);

        alert(error.message);

        return;

    }



    postText.value="";


    loadFeed();


};








// ==========================
// LOAD FEED
// ==========================

async function loadFeed(){



    if(!feedPosts)return;




    const {data:posts,error}=await supabase

    .from("posts")

    .select("*")

    .order(
        "created_at",
        {
            ascending:false
        }
    );





    if(error){

        console.log("POST ERROR:",error);

        feedPosts.innerHTML =
        "Could not load posts";

        return;

    }




    feedPosts.innerHTML="";




    if(!posts || posts.length===0){


        feedPosts.innerHTML =
        "No posts yet ✨";


        return;


    }






    for(const post of posts){



        const {data:userProfile}=await supabase

        .from("profiles")

        .select("*")

        .eq("id",post.user_id)

        .single();





        let verified="";



        if(
            userProfile?.role==="admin" ||
            userProfile?.role==="moderator"
        ){

            verified=
            `
            <span class="verified-mini">
            ✓
            </span>
            `;

        }







        feedPosts.innerHTML += `


        <div class="post-card">



            <div class="post-user">


                <img

                src="${
                userProfile?.avatar_url ||
                'assets/default.png'
                }"

                >



                <div>


                <h3>

                ${
                userProfile?.display_name ||
                "User"
                }

                ${verified}

                </h3>



                <p>

                @${userProfile?.username || ""}

                </p>


                </div>


            </div>





            <p class="post-content">

            ${post.content}

            </p>



        </div>


        `;


    }


}





loadFeed();