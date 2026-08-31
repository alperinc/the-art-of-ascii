// Sayfa yüklendiğinde çalışacak fonksiyon
$(document).ready(function () {

    $("button").hide(); // Tüm button'ları başlangıçta gizle
    $("button").each(function (i) {
        var name = $(this).attr('value'); // Butonun "value" değerini al
        $(this).delay(i * 100).slideDown(60); // Her buton gecikmeli olarak ekrana kayarak gelsin
        $(this).html(name); // Butonun içeriğini value değeriyle değiştir
    });

    // Butonlara tıklama olayı
    $("button").click(function () {
        var name = $(this).attr('value'); // Tıklanan butonun value değeri
        if (name == "") {
            // Eğer value boşsa hiçbir şey yapma
        } else {
            console.log('else') // Eğer boş değilse konsola "else" yaz
        }
    });
});


// Sayfa açıldığında çalınacak müzik dosyası
const audio = new Audio("./assets/music.mp3");

// Tüm body elementini seçiyoruz (müzik başlatma için)
const eventButton = document.querySelector("body");

// Bir event sadece 1 kez çalıştırılsın diye yardımcı fonksiyon
const listenOnce = (el, evt, fn) => {
    let fired = false; // Olay daha önce çalıştı mı kontrolü
    el.addEventListener(evt, (e) => {
        if (!fired) fn(e); // Eğer çalışmamışsa fonksiyonu çalıştır
        fired = true; // Bir kez çalıştırıldıktan sonra tekrar çalışmaz
    });
};

// Body'e ilk tıklamada müzik başlat
listenOnce(
    eventButton,
    'mousedown',
    () => audio.play()
);


// Geri sayım tarihi (27 Nisan 2024, saat 15:00 GMT)
var countDownDate = new Date("Apr 27, 2024 15:00 GMT-0000").getTime();

// Timer’ın görsel kısmını formatlamak için fonksiyon
function timePart(val, text) {
    // Eğer değer 9’dan küçükse başına "0" koy (örn. 07)
    return `<span class="timer">${val > 9 ? val : "0" + val}<span style="font-size: 12px">${text}</span></span>`
}

// Her 1 saniyede bir geri sayımı güncelle
var x = setInterval(function () {

    var now = new Date().getTime(); // Şu anki tarih ve saat

    var distance = countDownDate - now; // Hedef tarih ile şu an arasındaki fark

    // Gün, saat, dakika, saniye hesaplama
    var days = Math.floor(distance / (1000 * 60 * 60 * 24));
    var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    var seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Sonucu timer elementine yazdır
    let res = timePart(days, 'D') + timePart(hours, 'H') + timePart(minutes, 'M') + timePart(seconds, 'S');
    document.getElementById("timer").innerHTML = res

    // Eğer geri sayım bittiyse
    if (distance < 0) {
        clearInterval(x); // Sayaç durdur
        document.getElementById("timer").innerHTML = "READY"; // Timer yerine "READY" yaz
    }
}, 1000); // Her 1 saniyede bir çalıştır
