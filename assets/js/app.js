const cl = console.log;

const postContainer = document.getElementById('postContainer')
const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const bodyControl = document.getElementById('body')
const userIdControl = document.getElementById('userId')
const addPostBtn = document.getElementById('addPostBtn')
const UpdatePostBtn = document.getElementById('UpdatePostBtn')
const spinner = document.getElementById('spinner')

let BASE_URL = 'https://crud-post-90855-default-rtdb.firebaseio.com'
let POSTS_URL = `${BASE_URL}/posts.json`

function snackBar (msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

async function makeApiCall(api_url, method_name, msgBody = null){
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    spinner.classList.remove('d-none')

 try{   let res = await fetch(api_url, {
        method : method_name,
        body : msgBody,
        headers : {
            "auth" : "token from LS"
        }
    })
    let data = await res.json()
    if(!res.ok){
        let err = data.err | res.statusText | "Something went wrong"
        throw new Error(err)
    }
     return data
}
catch(err){
    snackBar(err)
}
finally{
    spinner.classList.add('d-none')
}
}

let postsArr = []

function createPostsArr (arr){
    let result = ''
    for(let i=arr.length-1; i>=0; i--){
        result += `
            <div class="col-md-4 mb-4" id="${arr[i].id}">
            <div class="card h-100">
                <div class="card-header">
                    <h3>${arr[i].title}</h3>
                </div>
                <div class="card-body">
                    <p>${arr[i].body}
                    </p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button 
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">Edit</button>
                    <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>`
    }
    postContainer.innerHTML = result;
}

async function fetchPosts(){
   let data = await makeApiCall(POSTS_URL, "GET")
   for(const key in data){
    postsArr.push({...data[key], id : key})
   }
   createPostsArr(postsArr)
}

fetchPosts()

async function onPostSubmit(eve){
    eve.preventDefault()
    let POST_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
   let data = await makeApiCall(POSTS_URL, "POST", POST_OBJ)
   postForm.reset()
    let col = document.createElement('div')
    col.className = 'col-md-4 mb-4'
    col.id = data.name
    col.innerHTML = `
           <div class="card h-100">
                <div class="card-header">
                    <h3>${POST_OBJ.title}</h3>
                </div>
                <div class="card-body">
                    <p>${POST_OBJ.body}
                    </p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button 
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">Edit</button>
                    <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div> `
    postContainer.prepend(col)
    snackBar(`The new Post with Id ${col.id}, is added successfully !!!`, 'success')        
}

async function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`
   let data = await makeApiCall(EDIT_URL, "GET")
    titleControl.value = data.title
    bodyControl.value = data.body
    userIdControl.value = data.userId
    addPostBtn.classList.add('d-none')
    UpdatePostBtn.classList.remove('d-none')
    snackBar(`The Post with Id ${EDIT_ID}, is patched successfully !!!`, 'success')
}

async function onPostUpdate(){
    let POST_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userIdControl : userIdControl.value
    }
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

    let data = await makeApiCall(UPDATE_URL, "PATCH", POST_OBJ)
    postForm.reset()
    let col = document.getElementById(UPDATE_ID)
    col.querySelector('.card-header h3').innerText = POST_OBJ.title
    col.querySelector('.card-body p').innerText = POST_OBJ.body
    addPostBtn.classList.remove('d-none')
    UpdatePostBtn.classList.add('d-none')
    snackBar(`The Post with Id ${UPDATE_ID}, is updated successfully !!!`, 'success')
}

async function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
 let result = await Swal.fire({
  title: `Do you want to remove the post with Id ${REMOVE_ID} ?`,
  showCancelButton: true,
  confirmButtonText: "Remove",
})
     if(result.isConfirmed){
        let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`
     let data = await makeApiCall(REMOVE_URL, "DELETE")
     ele.closest('.col-md-4').remove()
     snackBar(`The Post with Id ${REMOVE_ID}, is removed successfully !!!`, 'success')
    }

}

postForm.addEventListener("submit", onPostSubmit)
UpdatePostBtn.addEventListener("click", onPostUpdate)