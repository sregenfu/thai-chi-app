import { homeWorkouts } from './homeWorkouts.js'
import { calisthenicsWorkout } from './calisthenicsWorkouts.js'

export const durations = [5, 10, 15]

export const programs = [
  {
    id: 'tai-chi', title: 'Tai Chi', chinese: '太极拳', subtitle: 'Ruhe in Bewegung', category: 'BALANCE & ACHTSAMKEIT',
    description: 'Sanfte Bewegungen und vereinfachte Elemente aus dem Tai Chi.',
    sections: [
      { title: 'Aufwärmen', start: 0 },
      { title: 'Training', start: 5 },
      { title: 'Cool Down', start: 24 },
    ],
    steps: [
      { title: 'Schultern lockern', chinese: '放松肩膀', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Einmal heben und senken', instruction: 'Stelle deine Füße hüftbreit auf und löse die Knie leicht. Hebe die Schultern sanft an und lass sie langsam wieder sinken. Atme ruhig und natürlich.' },
      { title: 'Anfangsform – Arme heben', chinese: '起势', pose: 'lift', level: 'Leicht', repeat: 'Einmal anheben und senken', instruction: 'Hebe beide Arme langsam nach vorne bis etwa auf Brusthöhe und lass sie wieder sinken. Halte die Schultern entspannt und bewege dich nur so weit, wie es angenehm ist.' },
      { title: 'Arme sanft öffnen', chinese: '打开双臂', pose: 'open', level: 'Leicht', repeat: 'Einmal öffnen und zurückführen', instruction: 'Führe die Arme langsam seitlich nach außen und dann wieder entspannt vor den Körper. Halte die Schultern locker und bleibe im angenehmen Bewegungsbereich.' },
      { title: 'Gewicht verlagern', chinese: '重心转移', pose: 'shift', level: 'Leicht', repeat: 'Einmal nach links und rechts', instruction: 'Verlagere dein Gewicht langsam von einem Fuß zum anderen und wieder zurück. Beide Füße bleiben am Boden. Halte dich bei Bedarf an einer stabilen Lehne fest.' },
      { title: 'Handgelenke kreisen', chinese: '转动手腕', pose: 'stand', motion: 'wrists', level: 'Leicht', repeat: 'Eine ruhige Kreisbewegung', instruction: 'Komm zurück in die Mitte und lass die Schultern locker. Kreise deine Hände langsam und angenehm an den Handgelenken. Wechsle zwischendurch die Richtung.' },
      { title: 'Wolkenhände', chinese: '云手', pose: 'open', level: 'Mittel', repeat: 'Einmal nach links und rechts', instruction: 'Bewege die locker gerundeten Arme vor dem Körper langsam von einer Seite zur anderen. Drehe den Oberkörper dabei sanft mit. Beide Füße bleiben sicher am Boden.' },
      { title: 'Den Ball halten', chinese: '抱球', pose: 'lift', level: 'Mittel', repeat: 'Einmal die Handposition wechseln', instruction: 'Halte die Hände vor dem Körper, als würdest du einen großen Ball umfassen. Eine Hand ist oben, die andere unten. Wechsle langsam die Position der Hände.' },
      { title: 'Die Mähne des Wildpferds teilen', chinese: '野马分鬃', pose: 'open', level: 'Schwer', repeat: 'Einmal zu jeder Seite', instruction: 'Aus der Ballhaltung öffne einen Arm schräg nach vorne und den anderen nach unten. Kehre zur Mitte zurück und wechsle die Seite. Dies ist eine vereinfachte Übung im sicheren Stand.' },
      { title: 'Der weiße Kranich breitet die Flügel aus', chinese: '白鹤亮翅', pose: 'open', level: 'Schwer', repeat: 'Einmal öffnen und zurückführen', instruction: 'Führe eine Hand angenehm weit nach oben und die andere nach unten. Komme langsam zur Mitte zurück und wechsle die Seiten. Beide Füße bleiben am Boden.' },
      { title: 'Hände vorwärts drücken', chinese: '向前推掌', pose: 'lift', level: 'Mittel', repeat: 'Einmal drücken und zurückführen', instruction: 'Führe beide Hände in Brusthöhe langsam nach vorne, ohne die Ellenbogen durchzudrücken. Ziehe sie anschließend entspannt zurück.' },
      { title: 'Knie streifen', chinese: '搂膝', pose: 'shift', level: 'Schwer', repeat: 'Einmal zu jeder Seite', instruction: 'Streiche mit einer Hand seitlich am Oberschenkel vorbei, während die andere sanft nach vorne gleitet. Komm zur Mitte zurück und wechsle die Seite. Bleibe dabei sicher stehen.' },
      { title: 'Die Laute spielen', chinese: '手挥琵琶', pose: 'lift', level: 'Schwer', repeat: 'Einmal vorführen und zurücknehmen', instruction: 'Führe eine Hand langsam nach vorne, die andere bleibt näher am Körper. Nimm beide Hände zurück und wechsle die Seite. Halte die Schultern locker.' },
      { title: 'Hände kreuzen', chinese: '十字手', pose: 'open', level: 'Leicht', repeat: 'Einmal kreuzen und öffnen', instruction: 'Kreuze die entspannten Hände vor dem Körper und öffne sie anschließend wieder seitlich. Bleibe in einem angenehmen Bewegungsbereich.' },
      { title: 'Hände sinken lassen', chinese: '双手下沉', pose: 'lower', level: 'Leicht', repeat: 'Einmal heben und sinken lassen', instruction: 'Hebe die Hände locker vor den Körper und lass sie langsam nach unten sinken. Entspanne dabei die Schultern und atme natürlich.' },
      { title: 'Abschlussform', chinese: '收势', pose: 'stand', motion: 'hands-in', level: 'Leicht', repeat: 'Einmal die Hände zur Mitte und zurückführen', instruction: 'Führe die Hände langsam vor dem Körper zusammen und lass die Arme wieder seitlich sinken. Stehe ruhig und sicher und atme natürlich.' },
      { title: 'Atem und Arme synchronisieren', chinese: '呼吸配合抬臂', pose: 'lift', level: 'Leicht', repeat: 'Einmal heben und senken', instruction: 'Hebe die Arme beim Einatmen nur angenehm weit an und senke sie beim Ausatmen langsam wieder. Bleibe aufrecht und entspannt stehen.' },
      { title: 'Sanfter Kreis vor dem Körper', chinese: '身前画圆', pose: 'open', level: 'Mittel', repeat: 'Ein ruhiger Kreis pro Seite', instruction: 'Zeichne mit den Händen langsam einen kleinen Kreis vor dem Oberkörper. Wechsle anschließend die Richtung und bleibe in einem sicheren Bewegungsradius.' },
      { title: 'Gewicht sanft zurücknehmen', chinese: '重心缓慢回收', pose: 'shift', level: 'Leicht', repeat: 'Einmal vor und zurück', instruction: 'Setze einen Fuß leicht vor und verlagere das Gewicht kurz nach vorne. Nimm das Gewicht kontrolliert wieder zurück in die Mitte und wechsle dann die Seite.' },
      { title: 'Hände seitlich schweben lassen', chinese: '双手侧平移', pose: 'open', level: 'Leicht', repeat: 'Einmal nach links und rechts', instruction: 'Führe die Hände auf Brusthöhe weich zur Seite und wieder zurück zur Mitte. Schultern bleiben locker, Bewegung langsam und ohne Schwung.' },
      { title: 'Stille Endhaltung', chinese: '静立收功', pose: 'stand', motion: 'hands-in', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Lass die Arme entspannt sinken, finde einen sicheren Stand und spüre einen ruhigen Atemzug. Bleibe einen Moment still, bevor du die Einheit beendest.' },
      { title: 'Nacken lösen im Stand', chinese: '站姿放松颈肩', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Einmal heben und lösen', instruction: 'Lass die Schultern sanft aufsteigen und wieder sinken, ohne den Kopf zu kreisen. Der Blick bleibt ruhig nach vorne gerichtet.' },
      { title: 'Handflächen weich sinken lassen', chinese: '掌心缓慢下沉', pose: 'lower', level: 'Leicht', repeat: 'Einmal heben und sinken lassen', instruction: 'Hebe die Hände locker bis vor die Brust und führe sie mit weichen Handflächen wieder nach unten. Atme dabei ruhig und gleichmäßig.' },
      { title: 'Gewicht in die Mitte finden', chinese: '重心回到中正', pose: 'shift', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Verlagere dein Gewicht nur wenig zu beiden Seiten und finde anschließend wieder die Mitte. Bleibe jederzeit stabil stehen.' },
      { title: 'Hände vor dem Herzen sammeln', chinese: '双手合于胸前', pose: 'stand', motion: 'hands-in', level: 'Leicht', repeat: 'Einmal zusammenführen und lösen', instruction: 'Führe die Hände locker vor der Brust zusammen und löse sie wieder. Halte die Schultern entspannt und die Bewegung klein.' },
      { title: 'Abschlussatem im Stand', chinese: '站立收息', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Stehe sicher, lockere Gesicht und Schultern und nimm einen ruhigen Atemzug. Beende die Einheit erst, wenn du dich stabil fühlst.' },
      { title: 'Sanfte Schulterkreise', chinese: '轻柔转肩', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein Kreis pro Richtung', instruction: 'Kreise die Schultern langsam nach hinten und anschließend nach vorne. Halte den Nacken lang und die Bewegung klein.' },
      { title: 'Arme wie Wasser bewegen', chinese: '如水摆臂', pose: 'open', level: 'Leicht', repeat: 'Einmal nach links und rechts', instruction: 'Bewege die Arme weich und fließend vor dem Körper von einer Seite zur anderen. Bleibe aufrecht und ohne Schwung.' },
      { title: 'Ruhige Standmitte', chinese: '静站中定', pose: 'stand', motion: 'hands-in', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Finde einen stabilen Stand mit lockerem Oberkörper. Halte kurz inne und atme ruhig ein und aus.' },
      { title: 'Handflächen zum Boden', chinese: '掌心向地', pose: 'lower', level: 'Leicht', repeat: 'Einmal senken und lösen', instruction: 'Richte die Handflächen weich nach unten und lass die Arme entspannt sinken. Bleibe dabei gelassen und sicher stehen.' },
      { title: 'Bewusster Abschluss', chinese: '静心收尾', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Beende die Übungsreihe mit entspannten Schultern und ruhigem Atem. Nimm dir einen Moment, bevor du weitergehst.' },
    ],
  },
  {
    id: 'walking', title: 'Tai Chi Walking', chinese: '太极行走', subtitle: 'Schritt für Schritt', category: 'BEWEGUNG & GLEICHGEWICHT',
    description: 'Bewusst und langsam gehen – auf einem freien, sicheren Weg.',
    sections: [
      { title: 'Aufwärmen', start: 0 },
      { title: 'Training', start: 5 },
      { title: 'Cool Down', start: 24 },
    ],
    steps: [
      { title: 'Fußspitzen anheben', chinese: '抬脚尖', pose: 'stand', motion: 'toes', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Stelle dich aufrecht auf einen ebenen, freien Boden. Hebe abwechselnd eine Fußspitze leicht an und senke sie wieder. Halte dich bei Bedarf an einer stabilen Stütze fest.' },
      { title: 'Gewicht verlagern', chinese: '重心转移', pose: 'shift', level: 'Leicht', repeat: 'Einmal nach links und rechts', instruction: 'Verlagere dein Gewicht langsam von einem Bein auf das andere und wieder zurück. Bleibe dabei ruhig und sicher stehen.' },
      { title: 'Bewusst vorwärtsgehen', chinese: '缓慢向前走', pose: 'walk', level: 'Leicht', repeat: 'Ein kleiner Schritt', instruction: 'Setze einen Fuß in einem kleinen, bequemen Schritt nach vorne. Stelle ihn vollständig auf und verlagere erst dann langsam dein Gewicht. Wechsle bei jedem Schritt den Fuß.' },
      { title: 'Auf der Stelle gehen', chinese: '原地踏步', pose: 'walk', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Setze abwechselnd einen Fuß an Ort und Stelle leicht an und wieder ab. Gehe langsam und halte dich bei Bedarf an einer stabilen Stütze fest.' },
      { title: 'Fersen anheben', chinese: '提起脚跟', pose: 'stand', motion: 'heels', level: 'Leicht', repeat: 'Einmal heben und senken', instruction: 'Halte dich an einer stabilen Stütze fest. Hebe beide Fersen nur leicht und langsam an und senke sie wieder. Bleibe dabei sicher und atme ruhig.' },
      { title: 'Seitwärts gehen', chinese: '侧步行走', pose: 'side-step-together', level: 'Mittel', repeat: 'Ein Schritt zu jeder Seite', instruction: 'Mache einen kleinen Schritt zur Seite und stelle den anderen Fuß nach. Gehe dann in die andere Richtung. Nutze bei Bedarf eine stabile Stütze.' },
      { title: 'Ferse aufsetzen', chinese: '脚跟着地', pose: 'heel-tap', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Setze abwechselnd eine Ferse in einem kleinen Schritt nach vorne und stelle den Fuß langsam ab. Halte dich bei Bedarf fest.' },
      { title: 'Schritt und Gewicht zurück', chinese: '前步重心回移', pose: 'shift', level: 'Mittel', repeat: 'Einmal vor und zurück', instruction: 'Setze einen Fuß ein kleines Stück nach vorne. Verlagere das Gewicht sanft nach vorne und wieder zurück. Wechsle zwischendurch das vordere Bein und halte dich bei Bedarf fest.' },
      { title: 'Fuß abrollen', chinese: '脚掌滚动', pose: 'stand', motion: 'toes', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Rolle einen Fuß langsam von der Ferse zur Fußsohle ab, ohne dich weit nach vorne zu lehnen. Wechsle den Fuß und halte dich bei Bedarf fest.' },
      { title: 'Schritte mit lockeren Armen', chinese: '摆臂行走', pose: 'walk', level: 'Schwer', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Gehe kleine sichere Schritte auf einem freien Weg. Lass die Arme dabei entspannt und ohne Schwung mitgehen.' },
      { title: 'Vorwärts und zurück verlagern', chinese: '前后重心转移', pose: 'shift', level: 'Schwer', repeat: 'Einmal vor und zurück', instruction: 'Stelle einen Fuß leicht vor den anderen. Verlagere dein Gewicht langsam vor und zurück, ohne die Füße zu heben. Wechsle zwischendurch die Fußstellung und halte dich bei Bedarf fest.' },
      { title: 'Zehen seitlich auftippen', chinese: '侧点脚尖', pose: 'stand', motion: 'side-tap', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Tippe mit den Zehen eines Fußes leicht zur Seite und stelle ihn zurück. Wechsle die Seite und halte dich an einer stabilen Stütze fest.' },
      { title: 'Kleine Schritte nach vorne und zurück', chinese: '前后小步', pose: 'walk', level: 'Leicht', repeat: 'Einmal vor und zurück', instruction: 'Mache einen kleinen Schritt vor und setze denselben Fuß wieder zurück. Wechsle den Fuß. Halte dich fest und achte darauf, dass hinter dir Platz frei ist.' },
      { title: 'Schritt mit Händen öffnen', chinese: '开臂迈步', pose: 'open', level: 'Mittel', repeat: 'Einmal öffnen und zurückführen', instruction: 'Öffne im sicheren Stand die Arme ein wenig. Führe sie zurück und setze einen kleinen Schritt. Halte dich bei Bedarf fest und bewege nur einen Arm.' },
      { title: 'Ruhige Abschlussschritte', chinese: '缓步收尾', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Gehe noch ein paar kleine, ruhige Schritte und lass die Arme locker. Bleibe anschließend sicher stehen und atme natürlich.' },
      { title: 'Kleine Halbkreis-Schritte', chinese: '半圆小步', pose: 'walk', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Setze mit einem Fuß einen kleinen Halbkreis nach außen und stelle ihn wieder zurück. Wechsle dann den Fuß und halte die Bewegung langsam und kontrolliert.' },
      { title: 'Ferse und Zehen bewusst setzen', chinese: '脚跟脚尖控制落地', pose: 'stand', motion: 'toes', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Setze einen Fuß bewusst mit der Ferse auf und rolle sanft bis zu den Zehen. Wechsle die Seite und halte dich bei Bedarf an einer stabilen Stütze fest.' },
      { title: 'Ruhiger Seitwechsel', chinese: '平稳换重心', pose: 'shift', level: 'Leicht', repeat: 'Einmal nach links und rechts', instruction: 'Verlagere dein Gewicht in kleinen, ruhigen Bewegungen von einer Seite zur anderen. Halte den Oberkörper aufrecht und die Schritte klein.' },
      { title: 'Schritt mit Schulterlösung', chinese: '松肩缓步', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Gehe kleine Schritte und löse bei jedem Schritt bewusst die Schultern. Bleibe in deinem Tempo und pausiere bei Unsicherheit.' },
      { title: 'Abschluss im sicheren Stand', chinese: '站姿收尾', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Komm in einen sicheren Stand, entspanne Nacken und Schultern und nimm einen ruhigen Atemzug. Beende die Einheit erst, wenn du dich stabil fühlst.' },
      { title: 'Mini-Schritte am Platz', chinese: '原地小步', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Gehe am Platz mit sehr kleinen Schritten und bleibe aufrecht. Wenn nötig, halte dich an einer stabilen Stütze fest.' },
      { title: 'Fersen weich absenken', chinese: '脚跟缓慢落下', pose: 'stand', motion: 'heels', level: 'Leicht', repeat: 'Einmal heben und senken', instruction: 'Hebe die Fersen leicht an und senke sie langsam und kontrolliert wieder ab. Die Bewegung bleibt klein und ruhig.' },
      { title: 'Standbalance in der Mitte', chinese: '中正站立平衡', pose: 'shift', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Verlagere dein Gewicht nur wenig zu jeder Seite und finde wieder die Mitte. Bleibe entspannt und sicher stehen.' },
      { title: 'Ruhige Ausklangschritte', chinese: '缓步收功', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Setze noch ein paar ruhige, kleine Schritte und lass die Arme locker mitschwingen. Vermeide jeden Zeitdruck.' },
      { title: 'Standruhe zum Abschluss', chinese: '站立静息', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Bleibe in einem stabilen Stand, entspanne Schultern und Hände und nimm einen ruhigen Atemzug. Beende die Einheit erst mit sicherem Gefühl.' },
      { title: 'Langsamer Fersen-Zehen-Wechsel', chinese: '脚跟脚尖慢速交替', pose: 'stand', motion: 'toes', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Verlagere das Gewicht leicht und setze abwechselnd Ferse und Zehen kontrolliert auf. Halte dich bei Bedarf fest.' },
      { title: 'Kleine Diagonalschritte', chinese: '斜向小步', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt je Seite', instruction: 'Setze kleine Schritte schräg nach vorne und wieder zurück. Bleibe aufrecht und in deinem sicheren Bewegungsbereich.' },
      { title: 'Seitliches Gewichtspendeln', chinese: '左右重心摆动', pose: 'shift', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Verlagere dein Gewicht ruhig zu beiden Seiten, ohne die Füße weit zu bewegen. Pausiere sofort bei Unsicherheit.' },
      { title: 'Arme locker mitführen', chinese: '双臂自然摆动', pose: 'walk', level: 'Leicht', repeat: 'Ein Schritt mit jedem Fuß', instruction: 'Gehe in kleinen Schritten und lasse die Arme entspannt mitbewegen. Kein Schwung, nur ruhiger Rhythmus.' },
      { title: 'Abschluss mit sicherem Stand', chinese: '稳定站姿结束', pose: 'stand', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Komm in einen stabilen Stand, entspanne Schultern und Hände und beende die Einheit bewusst mit ruhigem Atem.' },
    ],
  },
  {
    id: 'chair-yoga', title: 'Stuhl Yoga', chinese: '椅子瑜伽', subtitle: 'Beweglichkeit & Kraft mit Stuhl', category: 'BEWEGLICHKEIT & KRAFT',
    description: 'Yoga-inspirierte Bewegungen und Kräftigung im Sitzen und am stabilen Stuhl.',
    sections: [
      { title: 'Aufwärmen', start: 0 },
      { title: 'Stuhl-Yoga & Kräftigung', start: 5 },
      { title: 'Cooldown & Stretching', start: 22 },
    ],
    steps: [
      { title: 'Fußspitzen anheben', chinese: '抬脚尖', pose: 'sit', motion: 'toes', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Setze dich auf einen stabilen Stuhl ohne Rollen und richte dich bequem auf. Hebe abwechselnd eine Fußspitze leicht an und senke sie wieder. Die Fersen bleiben am Boden.' },
      { title: 'Schultern lockern', chinese: '放松肩膀', pose: 'sit', motion: 'shoulders', level: 'Leicht', repeat: 'Einmal heben und senken', instruction: 'Hebe die Schultern sanft an und lass sie langsam wieder sinken. Atme dabei ruhig und halte die Luft nicht an.' },
      { title: 'Arme öffnen', chinese: '打开双臂', pose: 'sit-open', level: 'Leicht', repeat: 'Einmal öffnen und zurückführen', instruction: 'Führe die Arme langsam seitlich nach außen, nur so weit, wie es angenehm ist. Lass die Schultern locker und bringe die Hände zurück.' },
      { title: 'Seitliche Dehnung im Sitzen', chinese: '坐姿侧伸展', pose: 'sit-reach', level: 'Leicht', repeat: 'Einmal zu jeder Seite', instruction: 'Hebe einen Arm angenehm weit an und neige dich nur leicht zur anderen Seite. Komm langsam zurück und wechsle die Seite. Bleibe sicher auf dem Stuhl sitzen.' },
      { title: 'Handgelenke kreisen', chinese: '转动手腕', pose: 'sit', motion: 'wrists', level: 'Leicht', repeat: 'Eine ruhige Kreisbewegung', instruction: 'Bleibe bequem aufrecht sitzen und lass die Schultern locker. Kreise deine Hände langsam und angenehm an den Handgelenken. Wechsle zwischendurch die Richtung.' },
      { title: 'Katze und Kuh im Sitzen', chinese: '坐姿猫牛式', pose: 'sit', motion: 'torso', level: 'Mittel', repeat: 'Einmal runden und aufrichten', instruction: 'Lege die Hände auf die Oberschenkel. Runde den Rücken sanft und richte dich dann langsam wieder auf. Öffne den Brustkorb nur angenehm weit und atme ruhig.' },
      { title: 'Berg im Sitzen', chinese: '坐姿山式', pose: 'sit', motion: 'shoulders', level: 'Leicht', repeat: 'Einmal aufrichten und lösen', instruction: 'Stelle die Füße am Boden auf und richte den Oberkörper sanft auf. Entspanne anschließend die Schultern, ohne in dich zusammenzufallen. Atme natürlich.' },
      { title: 'Arme im Sitzen heben', chinese: '坐姿举臂', pose: 'sit-open', level: 'Mittel', repeat: 'Einmal heben und senken', instruction: 'Hebe beide Arme seitlich nur so weit an, wie es angenehm ist. Senke sie langsam wieder und halte die Schultern locker.' },
      { title: 'Drehung im Sitzen', chinese: '坐姿扭转', pose: 'sit', motion: 'twist', level: 'Mittel', repeat: 'Einmal zu jeder Seite', instruction: 'Drehe den Oberkörper aufrecht und nur ein kleines Stück zur Seite. Komm zur Mitte zurück und wechsle die Seite. Die Füße bleiben am Boden.' },
      { title: 'Sitzende Vorbeuge', chinese: '坐姿前屈', pose: 'sit', motion: 'torso', level: 'Mittel', repeat: 'Einmal vorbeugen und aufrichten', instruction: 'Lege die Hände auf die Oberschenkel und neige dich mit langem Rücken leicht aus der Hüfte nach vorne. Richte dich langsam wieder auf. Gehe nur so weit, wie es angenehm ist.' },
      { title: 'Adlerarme – vereinfacht', chinese: '简化鹰式手臂', pose: 'sit', motion: 'hands-in', level: 'Mittel', repeat: 'Einmal umarmen und öffnen', instruction: 'Lege die Hände locker auf die gegenüberliegenden Schultern, als würdest du dich umarmen. Öffne die Arme wieder. Wechsle, welcher Arm oben liegt.' },
      { title: 'Knie im Sitzen strecken', chinese: '坐姿伸膝', pose: 'sit', motion: 'knees', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Strecke langsam ein Knie ein wenig und setze den Fuß wieder ab. Wechsle das Bein. Bleibe aufrecht sitzen und halte dich bei Bedarf am Stuhl fest.' },
      { title: 'Fußkreise im Sitzen', chinese: '坐姿转脚踝', pose: 'sit', motion: 'ankles', level: 'Leicht', repeat: 'Ein Kreis pro Fuß', instruction: 'Hebe einen Fuß nur leicht an und kreise ihn langsam aus dem Fußgelenk. Setze ihn ab und wechsle den Fuß. Halte dich am Stuhl fest.' },
      { title: 'Brustkorb öffnen', chinese: '坐姿扩胸', pose: 'sit-open', level: 'Leicht', repeat: 'Einmal öffnen und lösen', instruction: 'Ziehe die Schultern sanft nach hinten und öffne die Arme ein kleines Stück. Löse die Haltung langsam wieder, ohne den Rücken zu überstrecken.' },
      { title: 'Hände zum Herzen', chinese: '双手合十', pose: 'sit', motion: 'hands-in', level: 'Leicht', repeat: 'Einmal zusammenführen und lösen', instruction: 'Führe die Handflächen locker vor der Brust zusammen und löse sie wieder. Sitze bequem, halte die Schultern entspannt und atme ruhig.' },
      { title: 'Knieheben im Sitzen', chinese: '坐姿抬膝', pose: 'sit', motion: 'march', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Sitze aufrecht, halte dich bei Bedarf am Sitz fest und hebe abwechselnd ein Knie leicht an. Setze den Fuß kontrolliert ab. Für eine leichtere Variante hebe den Fuß nur wenig.' },
      { title: 'Knieheben mit kurzem Halten', chinese: '坐姿抬膝停留', pose: 'sit', motion: 'march-hold', level: 'Schwer', repeat: 'Einmal links und rechts', instruction: 'Hebe im aufrechten Sitz ein Knie nur so weit wie angenehm an und halte kurz, ohne die Luft anzuhalten. Senke den Fuß kontrolliert und wechsle. Leichter: ohne Halten oder nur die Ferse anheben.' },
      { title: 'Bein kontrolliert strecken', chinese: '坐姿缓慢伸膝', pose: 'sit', motion: 'knees', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Strecke im aufrechten Sitz langsam ein Knie so weit wie angenehm und senke den Fuß wieder. Wechsle das Bein. Leichter: nur ein kleines Stück strecken und am Stuhl festhalten.' },
      { title: 'Beinstreckung mit Haltephase', chinese: '坐姿伸膝停留', pose: 'sit', motion: 'knees-hold', level: 'Schwer', repeat: 'Einmal links und rechts', instruction: 'Strecke ein Knie nur so weit wie angenehm, halte kurz und senke den Fuß langsam. Wechsle die Seite und atme ruhig. Leichter: kürzer halten oder direkt absenken.' },
      { title: 'Bein seitlich heben am Stuhl', chinese: '扶椅侧抬腿', pose: 'chair-stand', motion: 'side-tap', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Stelle dich hinter einen standsicheren Stuhl und halte dich an der Lehne fest. Hebe ein Bein seitlich nur ein kleines Stück und stelle es kontrolliert ab; wechsle die Seite. Leichter: mit den Zehen seitlich auftippen.' },
      { title: 'Bein nach hinten führen am Stuhl', chinese: '扶椅向后抬腿', pose: 'chair-stand', motion: 'back-leg', level: 'Mittel', repeat: 'Einmal links und rechts', instruction: 'Halte dich hinter einem standsicheren Stuhl an der Lehne fest. Führe ein gestrecktes Bein ein kleines Stück nach hinten, ohne ins Hohlkreuz auszuweichen, und stelle es zurück. Wechsle die Seite. Leichter: die Zehen bleiben am Boden.' },
      { title: 'Langsam aufstehen und hinsetzen', chinese: '缓慢起坐', pose: 'chair-stand', motion: 'rise', level: 'Schwer', repeat: 'Einmal aufstehen und hinsetzen', instruction: 'Nutze einen stabilen Stuhl ohne Rollen, möglichst mit der Lehne an einer Wand. Stelle die Füße hüftbreit auf. Stehe kontrolliert auf und setze dich langsam wieder hin; stütze dich bei Bedarf auf Armlehnen oder eine feste Stütze. Leichter: nur leicht vom Sitz lösen. Bei Unsicherheit im Sitzen bleiben.' },
      { title: 'Schultern zum Ausklang lösen', chinese: '放松肩部', pose: 'sit', motion: 'shoulders', level: 'Leicht', repeat: 'Einmal heben und lösen', instruction: 'Sitze bequem und lass die Schultern sanft aufsteigen und wieder sinken. Entspanne Gesicht und Hände und atme ruhig.' },
      { title: 'Wade im Sitzen sanft dehnen', chinese: '坐姿小腿伸展', pose: 'sit', motion: 'knees', level: 'Leicht', repeat: 'Einmal links und rechts', instruction: 'Setze im Sitzen eine Ferse etwas vor dir auf und strecke das Knie nur angenehm weit. Richte dich auf und neige dich bei Bedarf leicht aus der Hüfte nach vorne. Löse die Dehnung und wechsle die Seite; nicht federn.' },
      { title: 'Brustraum sanft öffnen', chinese: '轻柔扩胸', pose: 'sit-open', level: 'Leicht', repeat: 'Einmal öffnen und lösen', instruction: 'Öffne im aufrechten Sitz die Arme nur ein wenig zur Seite und lass die Schultern locker. Kehre langsam zurück und bewege dich ohne ins Hohlkreuz zu gehen.' },
      { title: 'Ruhiger Abschluss im Sitzen', chinese: '坐姿放松', pose: 'sit', motion: 'shoulders', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Stelle beide Füße bequem ab, lege die Hände auf die Oberschenkel und entspanne die Schultern. Atme natürlich, ohne den Atem anzuhalten oder eine bestimmte Tiefe zu erzwingen.' },
    ],
  },
  {
    id: 'yoga', title: 'Yoga', chinese: '瑜伽', subtitle: 'Sanfte Haltungen & bewusste Bewegung', category: 'BEWEGLICHKEIT & ACHTSAMKEIT',
    description: 'Einsteigerfreundliche Yoga-Haltungen auf der Matte und im Sitzen, mit Varianten für jedes Tempo.',
    sections: [
      { title: 'Aufwärmen', start: 0 },
      { title: 'Training', start: 5 },
      { title: 'Cool Down', start: 24 },
    ],
    steps: [
      { title: 'Bequemer Sitz auf der Matte (Sukhasana)', chinese: '简易坐', pose: 'floor-seat', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Setze dich auf eine gefaltete Decke und kreuze die Beine locker, ohne die Knie nach unten zu drücken. Wenn der Bodensitz unangenehm ist, nimm einen stabilen Stuhl. Richte dich bequem auf und atme natürlich.' },
      { title: 'Katze und Kuh im Sitz', chinese: '坐姿猫牛式', pose: 'floor-seat', motion: 'torso', level: 'Leicht', repeat: 'Einmal runden und aufrichten', instruction: 'Lege die Hände auf die Knie. Runde den Rücken sanft und richte dich beim nächsten Atemzug wieder auf, ohne ins Hohlkreuz zu gehen. Bleibe auf der Decke oder wechsle auf einen Stuhl.' },
      { title: 'Seitbeuge im bequemen Sitz (Parsva Sukhasana)', chinese: '简易坐侧伸展', pose: 'floor-seat', motion: 'open', level: 'Leicht', repeat: 'Einmal pro Seite', instruction: 'Sitze bequem mit gekreuzten Beinen. Stütze eine Hand neben dir ab und neige dich nur leicht zur Seite. Komm zur Mitte zurück und wechsle. Bei Druck im Knie nutze einen Stuhl.' },
      { title: 'Schultern und Handgelenke im Sitz lösen', chinese: '坐姿放松肩腕', pose: 'floor-seat', motion: 'wrists', level: 'Leicht', repeat: 'Ein Kreis pro Richtung', instruction: 'Lass die Schultern locker kreisen und bewege anschließend die Handgelenke langsam in beide Richtungen. Bleibe bequem sitzen und halte den Atem frei.' },
      { title: 'Katze und Kuh im Vierfüßler (Marjaryasana-Bitilasana)', chinese: '猫牛式', pose: 'floor-table', level: 'Leicht', repeat: 'Einmal runden und lösen', instruction: 'Komme auf Hände und Knie; lege bei Bedarf eine gefaltete Decke unter die Knie. Runde den Rücken sanft und kehre in eine neutrale Rückenposition zurück. Drücke nicht in den Rücken hinein. Alternativ bleibe bei der sitzenden Variante.' },
      { title: 'Kindhaltung (Balasana)', chinese: '婴儿式', pose: 'floor-child', level: 'Leicht', repeat: 'Einmal einnehmen und lösen', instruction: 'Knie auf eine weiche Matte und setze das Gesäß Richtung Fersen, nur so weit es angenehm ist. Lege die Hände nach vorne und den Kopf auf ein Kissen oder lasse ihn angehoben. Bei Knie- oder Atembeschwerden auslassen.' },
      { title: 'Herabschauender Hund (Adho Mukha Svanasana)', chinese: '下犬式', pose: 'floor-dog', level: 'Mittel', repeat: 'Einmal aufrichten und lösen', instruction: 'Beginne im Vierfüßler und schiebe das Becken langsam nach hinten und oben. Knie dürfen gebeugt bleiben; Hände fest in die Matte drücken. Bei Handgelenk-, Schulter- oder Schwindelbeschwerden auslassen und im Kindstand pausieren.' },
      { title: 'Kobra in kleiner Höhe (Bhujangasana)', chinese: '眼镜蛇式', pose: 'floor-prone', motion: 'cobra', level: 'Mittel', repeat: 'Einmal anheben und ablegen', instruction: 'Lege dich auf den Bauch, Hände neben die Schultern. Drücke nur leicht in die Hände und hebe den Brustkorb ein kleines Stück; das Becken bleibt liegen. Nacken lang lassen, bei Beschwerden auslassen.' },
      { title: 'Sphinxhaltung (Salamba Bhujangasana)', chinese: '人面狮身式', pose: 'floor-prone', motion: 'sphinx', level: 'Leicht', repeat: 'Einmal aufrichten und lösen', instruction: 'Lege dich auf den Bauch und stütze die Unterarme bequem unter den Schultern ab. Hebe den Brustkorb nur so weit, wie es im unteren Rücken angenehm bleibt. Lege dich wieder ab, wenn Druck entsteht.' },
      { title: 'Heuschrecke vorbereitet (Salabhasana)', chinese: '蝗虫式准备', pose: 'floor-prone', motion: 'locust', level: 'Schwer', repeat: 'Einmal leicht anheben und lösen', instruction: 'Lege dich auf den Bauch und halte den Nacken lang. Spanne den Bauch sanft an und hebe wahlweise nur den Brustkorb oder nur ein Bein wenige Zentimeter an. Nicht ruckartig heben; bei Rückenbeschwerden auslassen.' },
      { title: 'Schulterbrücke (Setu Bandha Sarvangasana)', chinese: '桥式', pose: 'floor-bridge', level: 'Mittel', repeat: 'Einmal heben und senken', instruction: 'Lege dich auf den Rücken, stelle die Füße hüftbreit auf und lass die Arme neben dem Körper. Hebe das Becken langsam nur so weit an, wie es angenehm ist, und senke es kontrolliert wieder. Kopf und Nacken bleiben ruhig.' },
      { title: 'Knie zur Brust im Liegen (Apanasana)', chinese: '抱膝式', pose: 'floor-supine', motion: 'knees-to-chest', level: 'Leicht', repeat: 'Einmal heranziehen und lösen', instruction: 'Lege dich auf den Rücken und ziehe ein Knie sanft Richtung Oberkörper; das andere Bein kann aufgestellt bleiben. Halte hinter dem Oberschenkel statt auf dem Knie. Wechsle die Seite und ziehe nicht mit Kraft.' },
      { title: 'Drehung in Rückenlage (Supta Matsyendrasana)', chinese: '仰卧扭转式', pose: 'floor-supine', motion: 'twist', level: 'Leicht', repeat: 'Einmal pro Seite', instruction: 'Lege dich auf den Rücken und stelle die Füße auf. Lass beide Knie langsam zu einer Seite sinken, nur so weit es bequem bleibt. Die Schultern dürfen angehoben sein. Kehre zur Mitte zurück und wechsle.' },
      { title: 'Liegender Schmetterling (Supta Baddha Konasana)', chinese: '仰卧束角式', pose: 'floor-supine', motion: 'butterfly', level: 'Leicht', repeat: 'Einmal öffnen und lösen', instruction: 'Lege dich bequem auf den Rücken und stelle die Füße auf. Lass die Knie nur dann sanft nach außen sinken, wenn es angenehm ist; stütze sie mit Kissen. Die Füße müssen nicht zusammenkommen.' },
      { title: 'Stabhaltung im Sitz (Dandasana)', chinese: '手杖式', pose: 'floor-staff', level: 'Leicht', repeat: 'Einmal aufrichten und lösen', instruction: 'Setze dich auf eine gefaltete Decke und strecke die Beine bequem nach vorne. Beuge die Knie, wenn die Rückseite der Beine zieht, und richte den Rücken entspannt auf. Alternativ sitze auf einem Stuhl.' },
      { title: 'Sitzende Vorbeuge (Paschimottanasana)', chinese: '坐姿前屈式', pose: 'floor-fold', level: 'Mittel', repeat: 'Einmal vorbeugen und aufrichten', instruction: 'Sitze mit nach vorne ausgestreckten Beinen, Knie gern gebeugt. Neige dich mit langem Rücken aus der Hüfte nach vorne und lege die Hände auf die Beine. Greife nicht nach den Füßen und gehe nur bis zur angenehmen Dehnung.' },
      { title: 'Schmetterlingssitz (Baddha Konasana)', chinese: '束角式', pose: 'floor-seat', level: 'Mittel', repeat: 'Einmal aufrichten und lösen', instruction: 'Setze dich auf eine gefaltete Decke und bringe die Fußsohlen locker zueinander. Halte Abstand zwischen den Füßen und stütze die Knie bei Bedarf mit Kissen. Drücke die Knie nicht nach unten.' },
      { title: 'Vierfüßlerstand mit diagonalem Strecken', chinese: '四点跪姿对侧伸展', pose: 'floor-table', motion: 'bird-dog', level: 'Schwer', repeat: 'Einmal pro Seite', instruction: 'Komme auf Hände und Knie. Strecke einen Arm nach vorne oder ein Bein nach hinten, zunächst gern nur die Zehen am Boden lassen. Halte den Rücken ruhig, setze ab und wechsle. Bei Unsicherheit nur einen Arm oder ein Bein bewegen.' },
      { title: 'Drehsitz auf der Matte (Ardha Matsyendrasana vorbereitet)', chinese: '半鱼王式准备', pose: 'floor-seat', motion: 'twist', level: 'Mittel', repeat: 'Einmal pro Seite', instruction: 'Sitze bequem, gern auf einer Decke, mit beiden Beinen locker angewinkelt. Drehe den Oberkörper nur ein kleines Stück und kehre zur Mitte zurück. Ziehe nicht am Knie und wechsle die Seite.' },
      { title: 'Seitstütz auf den Knien (Vasisthasana vorbereitet)', chinese: '侧板式准备', pose: 'floor-side-plank', level: 'Schwer', repeat: 'Einmal pro Seite', instruction: 'Stütze dich seitlich auf einem Unterarm ab und lasse beide Knie am Boden. Hebe das Becken nur ein kleines Stück oder bleibe in der Seitenlage. Schulter und Handgelenk nicht belasten, wenn es schmerzt; jederzeit ablegen.' },
      { title: 'Gestützte Schulterbrücke', chinese: '支撑桥式', pose: 'floor-bridge', level: 'Mittel', repeat: 'Einmal heben und senken', instruction: 'Lege dich auf den Rücken, stelle die Füße auf und hebe das Becken nur ein kleines Stück. Halte kurz, solange der Atem ruhig bleibt, und senke langsam ab. Bei Nacken- oder Rückenbeschwerden diese Variante auslassen.' },
      { title: 'Glückliches Baby (Ananda Balasana)', chinese: '快乐婴儿式', pose: 'floor-supine', motion: 'happy-baby', level: 'Mittel', repeat: 'Einmal halten und lösen', instruction: 'Lege dich auf den Rücken und ziehe die Knie nur angenehm Richtung Achseln. Halte hinter den Oberschenkeln oder an den Schienbeinen; die Füße müssen nicht gegriffen werden. Schaukeln ist nicht nötig.' },
      { title: 'Kindhaltung zum Ausruhen (Balasana)', chinese: '婴儿式休息', pose: 'floor-child', level: 'Leicht', repeat: 'Einmal einnehmen und aufrichten', instruction: 'Knie auf eine Matte und lege den Oberkörper auf ein Kissen oder die Oberschenkel, wenn es angenehm ist. Atme natürlich. Bei Druck in Knien oder Hüften lieber auf dem Rücken liegen oder auf einem Stuhl sitzen.' },
      { title: 'Liegender Schmetterling zum Ausklang (Supta Baddha Konasana)', chinese: '仰卧束角放松', pose: 'floor-supine', motion: 'butterfly', level: 'Leicht', repeat: 'Einmal öffnen und lösen', instruction: 'Lege dich bequem auf den Rücken und stelle die Füße auf. Lass die Knie nur dann sanft nach außen sinken, wenn es angenehm ist; stütze sie mit Kissen. Komme langsam wieder zur Mitte.' },
      { title: 'Knie sanft zum Oberkörper (Apanasana)', chinese: '仰卧抱膝放松', pose: 'floor-supine', motion: 'knees-to-chest', level: 'Leicht', repeat: 'Einmal pro Seite', instruction: 'Ziehe in Rückenlage ein Knie locker zum Oberkörper und halte hinter dem Oberschenkel. Das andere Bein kann aufgestellt bleiben. Löse langsam und wechsle die Seite; ziehe nicht mit Kraft.' },
      { title: 'Beine erhöht an der Wand (Viparita Karani vorbereitet)', chinese: '靠墙抬腿式', pose: 'floor-supine', motion: 'legs-up', level: 'Leicht', repeat: 'Einmal einnehmen und lösen', instruction: 'Lege dich in Wandnähe auf den Rücken und stütze die Unterschenkel auf einem Stuhl oder an der Wand ab. Wähle eine bequeme Entfernung und beende die Haltung langsam. Bei Unwohlsein sofort lösen.' },
      { title: 'Rückseite des Beins im Liegen dehnen', chinese: '仰卧腿后侧伸展', pose: 'floor-supine', motion: 'leg-stretch', level: 'Leicht', repeat: 'Einmal pro Seite', instruction: 'Lege dich auf den Rücken und hebe ein Bein nur so weit an, wie es angenehm bleibt. Halte hinter dem Oberschenkel oder nutze ein Tuch; das Knie darf gebeugt sein. Senke es langsam und wechsle.' },
      { title: 'Liegende Drehung zum Ausklang', chinese: '仰卧放松扭转', pose: 'floor-supine', motion: 'twist', level: 'Leicht', repeat: 'Einmal pro Seite', instruction: 'Lege dich auf den Rücken, stelle die Füße auf und lass die Knie ohne Zug zu einer Seite sinken. Atme ruhig und komme langsam zur Mitte zurück. Wechsle nur, wenn es angenehm ist.' },
      { title: 'Ruhen in Rückenlage (Savasana)', chinese: '摊尸式', pose: 'floor-supine', motion: 'rest', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Lege dich bequem auf den Rücken und stütze Knie oder Kopf bei Bedarf mit Kissen. Die Arme liegen locker; wenn Liegen unangenehm ist, ruhe auf einem Stuhl. Atme frei und natürlich.' },
      { title: 'Bequemer Sitz zum Abschluss (Sukhasana)', chinese: '简易坐收尾', pose: 'floor-seat', level: 'Leicht', repeat: 'Ein ruhiger Atemzug', instruction: 'Komme langsam in einen bequemen Sitz auf einer Decke oder auf einem Stuhl. Lass die Schultern locker und nimm einen natürlichen Atemzug. Stehe anschließend langsam und mit einer stabilen Stütze auf.' },
    ],
  },
  ...homeWorkouts,
  calisthenicsWorkout,
]

export const workouts = programs.flatMap(program => durations.map(minutes => ({
  ...program,
  id: minutes === 5 ? program.id : `${program.id}-${minutes}`,
  programId: program.id,
  minutes,
  duration: `ca. ${minutes} Min.`,
  steps: program.steps.slice(0, minutes),
})))

export function selectedWorkout(program, indices) {
  if (!program || !Array.isArray(indices) || indices.some((index, position) =>
    !Number.isInteger(index) || index < 0 || index >= program.steps.length || (position > 0 && index <= indices[position - 1])
  )) return null
  const minutes = indices.length
  const standard = durations.includes(minutes) && indices.every((index, position) => index === position)
  return {
    ...program,
    programId: program.id,
    id: minutes === 0 ? null : standard ? (minutes === 5 ? program.id : `${program.id}-${minutes}`) : `${program.id}-custom-${indices.join('-')}`,
    minutes,
    duration: `ca. ${minutes} Min.`,
    indices: [...indices],
    steps: indices.map(index => program.steps[index]),
  }
}

export function getWorkout(id) {
  if (typeof id !== 'string') return null
  const standard = workouts.find(workout => workout.id === id)
  if (standard) return standard
  const program = programs.find(item => id.startsWith(`${item.id}-custom-`))
  if (!program) return null
  const encoded = id.slice(`${program.id}-custom-`.length)
  if (!/^\d+(?:-\d+)*$/.test(encoded)) return null
  const workout = selectedWorkout(program, encoded.split('-').map(Number))
  return workout?.id === id ? workout : null
}

export function workoutTitle(id) {
  const workout = getWorkout(id)
  return workout ? `${workout.title} · ${workout.minutes} Min.` : id
}
