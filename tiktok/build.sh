set -e
cd "$(dirname "$0")/.."
mkdir -p tiktok-out/master tiktok-out/final
for id in TikTokMentirasP1 TikTokMentirasP2 TikTokMentirasP3 TikTokGravedadP1 TikTokGravedadP2 TikTokAbrazosP1 TikTokAbrazosP2 TikTokDibujosP1 TikTokDibujosP2; do
  m=tiktok-out/master/$id.mp4
  [ -f "$m" ] || npx remotion render $id "$m" --scale=0.75 --crf=16 --concurrency=4 --log=error
  d=$(npx remotion ffprobe -v error -show_entries format=duration -of csv=p=0 "$m" | tr -d '\r')
  vb=$(awk -v d="$d" 'BEGIN{printf "%d", (9.3*1000000*8/d - 96000)/1000}')
  npx remotion ffmpeg -y -hide_banner -loglevel error -i "$m" -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -b:v ${vb}k -pass 1 -passlogfile tiktok-out/p_$id -an -f mp4 NUL
  npx remotion ffmpeg -y -hide_banner -loglevel error -i "$m" -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -b:v ${vb}k -pass 2 -passlogfile tiktok-out/p_$id -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart tiktok-out/final/$id.mp4
  echo "$id dur=$d vb=${vb}k size=$(stat -c %s tiktok-out/final/$id.mp4)"
done
echo ALL_DONE
