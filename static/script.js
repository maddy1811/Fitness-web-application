window.addEventListener("scroll", () => {
    const header = document.querySelector("header");

    if(window.scrollY > 50){
        header.style.background = "#000";
    }else{
        header.style.background = "rgba(0,0,0,0.7)";
    }
});


const counters = document.querySelectorAll(".counter");

let started = false;

function startCount(){

    counters.forEach(counter => {

        counter.innerText = "0";

        const target = +counter.getAttribute("data-target");

        const updateCounter = () => {

            const current = +counter.innerText;

            const increment = target / 100;

            if(current < target){

                counter.innerText = `${Math.ceil(current + increment)}`;

                setTimeout(updateCounter, 20);

            }else{
                counter.innerText = target;
            }
        };

        updateCounter();
    });
}


window.addEventListener("scroll", () => {

    const statsSection = document.querySelector(".stats-section");

    const sectionTop = statsSection.offsetTop;

    const sectionHeight = statsSection.clientHeight;

    if(window.scrollY > sectionTop - sectionHeight / 2 && !started){

        startCount();

        started = true;
    }
});