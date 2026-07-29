const inputSearch = document.getElementById("inputSearch")
const autocompleteList = document.getElementById("autocompleteList")
const repoList = document.getElementById("repoList")

// Debounce function to limit API calls
function debounce(fn, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout)
        timeout = setTimeout(() => fn.apply(this, args), delay)
    }
}

async function fetchRepositories(query) {
    if (!query.trim()) {
        autocompleteList.innerHTML = ""
        autocompleteList.style.display = "none"
        return
    }

    try {
        const res = await fetch(`https://api.github.com/search/repositories?q=${query}&per_page=5`)
        if (!res.ok) throw new Error("Failed to fetch")
        
        const data = await res.json()
        renderAutocomplete(data.items)
    } catch (e) {
        console.error(e)
    }
}

function renderAutocomplete(items) {
    autocompleteList.innerHTML = ""
    
    if (!items || items.length === 0) {
        autocompleteList.style.display = "none"
        return
    }

    items.forEach(item => {
        const li = document.createElement("li")
        li.classList.add("autocomplete-item")
        li.textContent = item.name
        
        li.addEventListener("click", () => {
            addRepository(item)
            inputSearch.value = ""
            autocompleteList.innerHTML = ""
            autocompleteList.style.display = "none"
        })
        
        autocompleteList.appendChild(li)
    })
    
    autocompleteList.style.display = "block"
}

function addRepository(repo) {
    const li = document.createElement("li")
    li.classList.add("repo-item")
    
    // Create the info container
    const infoDiv = document.createElement("div")
    infoDiv.classList.add("repo-info")
    
    // Repository name as a link
    const nameLink = document.createElement("a")
    nameLink.href = repo.html_url
    nameLink.target = "_blank"
    nameLink.textContent = repo.name
    
    // Owner name
    const ownerText = document.createElement("p")
    ownerText.textContent = `Owner: ${repo.owner.login}`
    
    // Stars
    const starsText = document.createElement("p")
    starsText.textContent = `Stars: ${repo.stargazers_count}`
    
    infoDiv.appendChild(nameLink)
    infoDiv.appendChild(ownerText)
    infoDiv.appendChild(starsText)
    
    // Create delete button
    const deleteBtn = document.createElement("button")
    deleteBtn.classList.add("delete-btn")
    deleteBtn.textContent = "Delete"
    deleteBtn.addEventListener("click", () => {
        li.remove()
    })
    
    li.appendChild(infoDiv)
    li.appendChild(deleteBtn)
    
    repoList.appendChild(li)
}

// Attach debounced event listener to input
const debouncedFetch = debounce(fetchRepositories, 500)

inputSearch.addEventListener("input", (e) => {
    debouncedFetch(e.target.value)
})