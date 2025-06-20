
// Content filtering
exports.isAbusive = (text) => {
  const abusiveWords = ["badword1", "badword2", "hate", "abuse"];
  return abusiveWords.some(word => text.toLowerCase().includes(word));
};

// Link tracking
exports.trackLink = (text) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, (url) => {
    const trackedUrl = `http://localhost:3000/track?url=${encodeURIComponent(url)}`;
    return trackedUrl;
  });
};

