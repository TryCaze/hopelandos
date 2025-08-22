import Image from "next/image";

export default function Miku() {
    return(
        <div>
        {/* Menu bar */}
          <div className="flex items-center px-2 py-1 bg-[#d9f8ec] text-[#134c39] text-xs border-b border-[#8ee7c7]">
            <div className="px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded">File</div>
            <div className="px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded">Edit</div>
            <div className="px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded">Search</div>
            <div className="px-2 py-0.5 mx-0.5 hover:bg-[#b5f0da] rounded">Help</div>
          </div>
            <Image src="/images/hatsune.jpg" alt="MIKU OO EE OO" height={480} width={480} />
        </div>
    )
}