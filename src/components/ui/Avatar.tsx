const Avatar = ({
    name,
    url
}: any)=>{
    return (url?<img className="w-10 h-10 rounded-full" src={url}/>:<div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold">
        {name.charAt(0)}
      </div>)
}

export default Avatar;