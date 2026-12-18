// Settings for the DTO Big Christmas Quiz. Not secret: Firebase web config is meant to be public;
// the database security rules are what protect the data.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyB67TW1hMScFeknNen0F700_7r8Lz4lLBA',
  authDomain: 'dto-christmas-quiz.firebaseapp.com',
  projectId: 'dto-christmas-quiz',
  storageBucket: 'dto-christmas-quiz.firebasestorage.app',
  messagingSenderId: '612057924493',
  appId: '1:612057924493:web:31dbe36abfcf8d2e3ef3c4',
};

// Santa's welcome: one line per clip, shown as captions while it plays.
const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_3DjKc6PAQ5Ksy0mRcrSxKpCqA5S/';
// Santa's goodbye when the host ends the quiz.
export const SANTA_BYE = ['Ho ho ho! What a quiz! Congratulations to our Christmas champion, and well done to every single one of you for playing. So have a very merry Christmas, my friends, and a very happy new year! Ho ho ho!', 'santa/bye.mp3'];
export const SANTA = [
  ['Ho ho ho! Welcome, everyone, to the end-of-year DTO Big Christmas Quiz!', 'santa/01.mp3', CDN + 'hf_20261210_134849_036592ac-a3fd-41cd-ad16-07a57d4db4a9.mp3'],
  ['Now, I’ve checked my list twice to see who’s been naughty or nice this year… and from the looks of it, you’ve all been very nice!', 'santa/02.mp3', CDN + 'hf_20261210_134850_6b47f411-b9d6-4ebd-b5cc-58e8af61c2c0.mp3'],
  ['Especially Steve, Kelly… and my helpful Christmas Dinosaur, who’ll be handing out the presents in today’s Big DTO Christmas Quiz!', 'santa/03.mp3', CDN + 'hf_20261210_134955_52139cce-767f-48df-8630-68af4a337cc0.mp3'],
  ['And a little elf told me some of you are very competitive. Olivia, I’m looking at you! We’re expecting big things from you today.', 'santa/04.mp3', CDN + 'hf_20261210_134957_4865d16f-9f40-4c52-a0a0-65208e037ab6.mp3'],
  ['Grab your phone and scan the QR code on the screen. Enter your festive nickname, then sit tight and wait for the first question.', 'santa/05.mp3', CDN + 'hf_20261210_134850_8dbe80c3-7bf9-402f-82a7-ed4b7918e69b.mp3'],
  ['There are twenty questions across five rounds. Answer on your phone and lock it in before the timer runs out.', 'santa/06.mp3', CDN + 'hf_20261210_134851_70a6daf5-8130-4e33-bd9a-eebd79f940a5.mp3'],
  ['Speed counts! The faster you answer correctly, the more points you score, and the quickest correct answer on every question wins a bonus.', 'santa/07.mp3', CDN + 'hf_20261210_134851_5cae8422-1314-4e01-8f6c-8ecc3913a005.mp3'],
  ['Watch this big screen: the top twenty will appear after every question.', 'santa/08.mp3', CDN + 'hf_20261210_134954_006811f6-bccc-402c-9981-21ff46431717.mp3'],
  ['And one more thing: no AI! That means you, AI Rich and Gustav. Santa’s watching, and I don’t want to see anyone using AI to get an advantage!', 'santa/09.mp3', CDN + 'hf_20261210_134849_7a3a44de-f59b-496f-be0c-973567e6d3db.mp3'],
  ['Play fair, no Googling. Good luck, everyone, and merry Christmas! Ho ho ho!', 'santa/10.mp3', CDN + 'hf_20261210_134849_a1358219-017d-42eb-86e2-387d0e931603.mp3'],
];

// Fleet edition: Santa's welcome without the DTO in-jokes, reusing his general rules lines.
export const SANTA_FLEET = [
  ['Ho ho ho! Welcome, everyone, to the Christmas Quiz!', 'santa/fleet01.mp3'],
  ['Grab your phone and scan the QR code on the screen. Enter your festive nickname, then sit tight and wait for the first question.', 'santa/05.mp3'],
  ['There are twenty-five questions across five rounds. Answer on your phone and lock it in before the timer runs out.', 'santa/fleet03.mp3'],
  ['Speed counts! The faster you answer correctly, the more points you score, and the quickest correct answer on every question wins a bonus.', 'santa/07.mp3'],
  ['Watch this big screen: the top twenty will appear after every question.', 'santa/08.mp3'],
  ['Play fair, no Googling. Good luck, everyone, and merry Christmas! Ho ho ho!', 'santa/10.mp3'],
];
