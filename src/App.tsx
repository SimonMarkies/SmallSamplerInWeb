import { useState, useEffect, useRef, type KeyboardEvent, type RefObject} from 'react'
import './App.css'
import pianoTestSample from './assets/PianoSample.wav'
import WhiteKey from './components/whiteKey'
import BlackKey from './components/blackKey'


function App() {

  type Voice = {
    source: AudioBufferSourceNode;
    gain: GainNode;
  }

  const velocityValueRef = useRef(0.7);
  const octaveValueRef = useRef(0);  
  const attackValueRef = useRef(0);
  const releaseValueRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioContext = useRef(new AudioContext());
  const bufferRef = useRef<AudioBuffer | null>(null);
  const activeVoice = useRef<Map<string, Voice>>(new Map());
  
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set);
  const recorderDestination = useRef<MediaStreamAudioDestinationNode | null>(null);

  const keyDictionary = ['a','w','s','e','d','f','t','g','z','h','u','j','k'];

  const keys = [
    { key: 'a', type: 'white' },
    { key: 'w', type: 'black' },
    { key: 's', type: 'white' },
    { key: 'e', type: 'black' },
    { key: 'd', type: 'white' },
    { key: 'f', type: 'white' },
    { key: 't', type: 'black' },
    { key: 'g', type: 'white' },
    { key: 'z', type: 'black' },
    { key: 'h', type: 'white' },
    { key: 'u', type: 'black' },
    { key: 'j', type: 'white' },
    { key: 'k', type: 'white' },
  ];


  useEffect(() => {
    loadSample(pianoTestSample).then(buffer => {
      bufferRef.current = buffer;
    });
  }, []); 
  

  const keydown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.repeat) return;
    if (!bufferRef.current) return;
    

    switch (event.key) {
      case 'x':
        octaveValueRef.current += 12;
        break;
      case 'y':
        octaveValueRef.current -= 12;
        break;
      case 'c':
        velocityValueRef.current -=  0.1;
        console.log(velocityValueRef.current); 
        break;
      case 'v':
        velocityValueRef.current += 0.1;
        console.log(velocityValueRef.current); 
        break;
    }

    if (keyDictionary.includes(event.key)) {
      const index = keyDictionary.indexOf(event.key);
      setPressedKeys(prev => new Set(prev).add(event.key));
      
      playSound(bufferRef.current, index, event.key);
    }
  }


  const handleMouseDownKey = (key: string) => {
    if (!bufferRef.current) return;
    if (activeVoice.current.has(key)) return; 

    const index = keyDictionary.indexOf(key);

    setPressedKeys(prev => new Set(prev).add(key));
    playSound(bufferRef.current, index, key);
  };


  const keyup = (event: KeyboardEvent<HTMLInputElement>) => {
    if(keyDictionary.includes(event.key))
    {
      setPressedKeys(prev => {
      const newSet = new Set(prev);
        newSet.delete(event.key);
        return newSet;
      });
    }
   
    const voice = activeVoice.current.get(event.key);
    if (!voice) return;

    triggerRelease(voice.gain, releaseValueRef.current);

    setTimeout(() => {
      voice.source.stop();
      activeVoice.current.delete(event.key);
    }, 1000);
  };

  const handleMouseUpKey = (key: string) => {
    setPressedKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(key);
      return newSet;
    });

    const voice = activeVoice.current.get(key);
    if (!voice) return;

    triggerRelease(voice.gain, releaseValueRef.current);

    setTimeout(() => {
      voice.source.stop();
      activeVoice.current.delete(key);
    }, 1000);
  };

  const loadSample = async (audioPath: string): Promise<AudioBuffer> => {
    const response = await fetch(audioPath);
    const arrayBuffer = await response.arrayBuffer(); 
    return await audioContext.current.decodeAudioData(arrayBuffer);
  }

  const playSound = (buffer: AudioBuffer, noteIndex: number, key: string) => {
    const audioSrc = audioContext.current.createBufferSource();
    audioSrc.buffer = buffer;

    const gainNode = audioContext.current.createGain();
    gainNode.gain.value = 0;  

    audioSrc.connect(gainNode);
    gainNode.connect(audioContext.current.destination);

    if (recorderDestination.current) {
      gainNode.connect(recorderDestination.current);
    }

    audioSrc.playbackRate.value = Math.pow(2,(noteIndex + octaveValueRef.current) / 12);
      
    audioSrc.start();

    const attack = Math.max(0.002, attackValueRef.current);
    triggerAttack(gainNode, attack, 0.4, velocityValueRef);

    activeVoice.current.set(key, {
      source: audioSrc,
      gain: gainNode,
    });

  }

  const triggerAttack = (
    gainNode: GainNode, 
    attack: number, 
    decay: number,
    substain: RefObject<number>
  ) => {
    const gain = gainNode.gain;
    const now = audioContext.current.currentTime;
    

    gain.cancelScheduledValues(now);
    gain.setValueAtTime(0, now);
    gain.linearRampToValueAtTime(1, now + attack); 
    gain.linearRampToValueAtTime(substain.current, now + attack + decay);
  }

  const triggerRelease = (gainNode: GainNode, release: number) => {
   
    const gain: AudioParam = gainNode.gain;
    const now: number = audioContext.current.currentTime;

    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);

    const currentValue = gain.value;
    gain.setValueAtTime(currentValue, now);
    
    gain.setTargetAtTime(0, now, Math.max(0.001, release));
  }


  return (
    <div className='w-full h-full'>
      <h1 className='w-full left-0 mb-10'>SimpleSampler</h1> 

      <div className='flex flex-row gap-2'>
        <div className='flex left-0'>
          <p className='pr-5'>Attack Slider</p>
          <input type="range" name="AttackSlider" max={50} step={1} onChange={(e) => {attackValueRef.current = (Number(e.target.value) / 100)} }/>
        </div>

        <div className='flex right-0 '>
          <p className='pr-5'>Release Slider</p>
          <input type="range" name="ReleaseValue" max={50} step={1} onChange={(e) => {releaseValueRef.current = (Number(e.target.value) / 100) }} />
        </div>
      </div>
      
      <div className='w-full mt-5 h-10 flex flex-row gap-5 '>
        <p className='flex items-center'>Keyboard Input:</p>
        <input ref={inputRef} className='h-10 w-10  flex items-center border-2 rounded-full text-transparent bg-transparent outline-none' 
          type="text" onKeyDown={keydown} onKeyUp={keyup} />
      </div>
      <div className="mt-10 h-90 w-full relative flex flex-col" onMouseDown={() => inputRef.current?.focus()}>
        <div className='h-40 w-full flex flex-row ml-9'>
          <div className='flex flex-row'>
            <BlackKey
              key={keys[1].key}
              noteKey={keys[1].key}
              pressedNote={pressedKeys.has(keys[1].key)}
              onPress={handleMouseDownKey}
              onRelease={handleMouseUpKey}
            />
            <BlackKey
              key={keys[3].key}
              noteKey={keys[3].key}
              pressedNote={pressedKeys.has(keys[3].key)}
              onPress={handleMouseDownKey}
              onRelease={handleMouseUpKey}
            />
          </div>
          <div className='ml-19 flex flex-row'>
            <BlackKey
              key={keys[6].key}
              noteKey={keys[6].key}
              pressedNote={pressedKeys.has(keys[6].key)}
              onPress={handleMouseDownKey}
              onRelease={handleMouseUpKey}
            />
            <BlackKey
              key={keys[8].key}
              noteKey={keys[8].key}
              pressedNote={pressedKeys.has(keys[8].key)}
              onPress={handleMouseDownKey}
              onRelease={handleMouseUpKey}
            />
            <BlackKey
              key={keys[10].key}
              noteKey={keys[10].key}
              pressedNote={pressedKeys.has(keys[10].key)}
              onPress={handleMouseDownKey}
              onRelease={handleMouseUpKey}
            />
          </div>          
        </div>  
        <div className='h-50 flex flex-row'>
          {keys.map((k) =>
            k.type === "white" && (
              <WhiteKey
                key={k.key}
                pressedNote={pressedKeys.has(k.key)}
                onPress={handleMouseDownKey}
                onRelease={handleMouseUpKey}   
                noteKey={k.key}            
              />
             ) 
          )}
        </div>
      </div>
    </div>
  )
}

export default App


