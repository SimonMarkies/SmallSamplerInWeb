import { type KeyType } from "@/Types/Key";
import { useState } from "react";

function WhiteKey({pressedNote, noteKey, onPress, onRelease}:KeyType) 
{
    const [keyClick, setKeyClicked] = useState(false);
    return (
        <button 
            onMouseDown={() => {
                setKeyClicked(true);
                onPress(noteKey);
            }} 

            onMouseLeave={() => {
                setKeyClicked(false);
                onRelease(noteKey);
            }}

            onMouseUp={() => {
                setKeyClicked(false);
                onRelease(noteKey);
            }} 
            className="w-20 h-full flex border-3 rounded-full border-gray-300 bg-gray-200 justify-center items-center"
            >
            <p>{pressedNote}</p>
            <div className= {`w-5 h-5  rounded-full  mt-20 transition-all ${pressedNote || keyClick ? "bg-black" : "bg-white" }`} />
            
        </button>
    )
}

export default WhiteKey;