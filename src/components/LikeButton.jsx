const LikeButton = ({ postId, token }) => {
const toggleLike = async () => {
await fetch(`http://localhost:5000/api/likes/${postId}`, {
method: "POST",
headers: {
Authorization: `Bearer ${token}`,
},
});
};


return token ? <button onClick={toggleLike}>❤️ Like</button> : null;
};


export default LikeButton;