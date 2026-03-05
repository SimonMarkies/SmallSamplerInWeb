import { type KeyType } from "@/Types/Key";
import { useState } from "react";

function BlackKey({pressedNote, noteKey, onPress, onRelease}:KeyType) 
{
    const [clickKey, setClickKey] = useState(false);

    return (
        <button 
            onMouseDown={() => {
                setClickKey(true);
                onPress(noteKey);
            }} 

            onMouseLeave={() => {
                setClickKey(false);
                onRelease(noteKey);
            }}

            onMouseUp={() => {
                setClickKey(false);
                onRelease(noteKey);
            }} 
            className="w-20 h-full flex border-3 rounded-full border-grey-300 bg-black justify-center items-center">
            <p>{pressedNote}</p>
            <div className= {`w-5 h-5  rounded-full  mt-20 transition-all ${pressedNote || clickKey ? "bg-white" : "bg-black" }`} />
            
        </button>
    )
}

export default BlackKey;