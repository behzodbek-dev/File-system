const elForm = document.querySelector(".js-file-form");
const elFileList = document.querySelector(".js-files-list");
const elFileInp = document.querySelector(".js-file-inp");
const elFileDescript = document.querySelector(".js-file-descript");
const elVideoTem = document.querySelector(".js-video-tem").content;
const elImgTem = document.querySelector(".js-img-tem").content;
const request = window.indexedDB.open("Files", 3);
let db;

function renderFile () {
    let transaction = db.transaction("files", "readonly");
    let store = transaction.objectStore("files");
    let req = store.getAll();
    req.onsuccess = res => {
        res = res.target.result;
        const docFrag = document.createDocumentFragment();
        elFileList.innerHTML = '';
        res.forEach(({type, description, value, date, id, edited}) => {
            if(type == "video"){
                let clone = elVideoTem.cloneNode(true);  
                clone.querySelector(".js-video").src = value;
                clone.querySelector(".js-video-type").textContent = type;
                clone.querySelector(".js-video-time-upload").textContent = edited ? `Edited: ${date.join(" ")}` : `Uploaded: ${date.join(" ")}`;
                clone.querySelector(".js-video-descript").textContent = description;
                clone.querySelector(".js-del-btn").dataset.id = id;
                clone.querySelector(".js-edit-btn").dataset.id = id;
                clone.querySelector(".js-edit-descript").dataset.id = id;
                docFrag.prepend(clone);
            };
            if(type == "image"){
                 let clone = elImgTem.cloneNode(true);
                 clone.querySelector(".js-img").src = value;
                 clone.querySelector(".js-img-type").textContent = type;
                 clone.querySelector(".js-img-upload-time").textContent = edited ? `Edited: ${date.join(" ")}` : `Uploaded: ${date.join(" ")}`;
                 clone.querySelector(".js-img-descript").textContent = description;
                 clone.querySelector(".js-del-btn").dataset.id = id;
                 clone.querySelector(".js-edit-btn").dataset.id = id;
                 clone.querySelector(".js-edit-descript").dataset.id = id;
                 docFrag.prepend(clone);
            };
            elFileList.prepend(docFrag);
        });
    };
};

request.onsuccess = res => {
    db = res.target.result;
    renderFile();
    return db;
};
request.onerror = err => {
    db = res.target.result;
    return db;
};
request.onupgradeneeded = evt => {
    db = evt.target.result;
    if(!(db.objectStoreNames.contains("files"))) db.createObjectStore("files", {keyPath: "id", autoIncrement: true});
};

elForm.addEventListener("submit", evt => {
    evt.preventDefault();
    try {
        let value = elFileInp.files[0]; 
        const reader = new FileReader();
        reader.onload = () => {
            const file = {
                type: value.type.split("/")[0],
                description: elFileDescript.value,
                value: reader.result,
                date: Date().split(" ").slice(2, 5)
            };
            let transaction = db.transaction("files", "readwrite");
            let store = transaction.objectStore("files");
            store.add(file);
            renderFile();
        };
        reader.readAsDataURL(value);
    } catch (error) {
        console.log(error)
    };
});

elFileList.addEventListener("click", evt => {
    const id = Number(evt.target.dataset.id);
    const transaction = db.transaction("files", "readwrite");
    const store = transaction.objectStore("files");
    if(evt.target.matches(".js-del-btn")){
        const req = store.delete(id);
        req.onsuccess = () => renderFile();
    };
    if(evt.target.matches(".js-edit-descript")){
        const req = store.get(id);
        req.onsuccess = evt => {
            evt = evt.target.result;
            const newDescript = prompt("Pease enter new description !", evt.description);
            const file = {
                id, 
                type: evt.type,
                description: newDescript,
                value: evt.value,
                date: Date().split(" ").slice(2, 5),
                edited: 1
            };  
            const request = store.put(file);
            request.onsuccess = () => renderFile();
        };
    };
}); 

elFileList.addEventListener("change", evt => {
    if(evt.target.matches(".js-edit-btn")){
        const value = evt.target.files[0];
        const id = Number(evt.target.dataset.id);
        const reader = new FileReader();
        reader.onload = () => {
            const transaction = db.transaction("files", "readwrite");
            const store = transaction.objectStore("files");
            const req = store.get(id);
            req.onsuccess = (evt) => {
                const file = {
                    id, 
                    type: value.type.split("/")[0],
                    description: evt.target.result.description,
                    value: reader.result,
                    date: Date().split(" ").slice(2, 5),
                    edited: 1
                };
                const request = store.put(file);
                request.onsuccess = () => renderFile();
            };
        };
        reader.readAsDataURL(value);
    };  
}); 