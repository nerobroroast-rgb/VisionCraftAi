$ErrorActionPreference = 'Stop'

$mediaDir = $PSScriptRoot
$copyDir = Join-Path $mediaDir 'copy'
$photo = Join-Path $mediaDir 'visioncraft-board-lifestyle.png'
$homeImage = Join-Path $mediaDir 'home-page.png'
$create = Join-Path $mediaDir 'create-page.png'
$questionnaire = Join-Path $mediaDir 'questionnaire-page.png'
$output = Join-Path $mediaDir 'visioncraft-ai-20s-ad.mp4'
$filterPath = Join-Path $mediaDir 'ad-filter.txt'
$ffmpeg = 'D:\LifeAtAaroha_AI_Studio\Software\ffmpeg-9.1-essentials_build\bin\ffmpeg.exe'

New-Item -ItemType Directory -Force -Path $copyDir | Out-Null
$utf8 = [System.Text.UTF8Encoding]::new($false)
$copy = [ordered]@{
  'brand.txt' = 'VISIONCRAFT AI'
  'intro-title.txt' = @('Your dream life','starts with a vision.') -join [Environment]::NewLine
  'intro-body.txt' = 'A personal vision board, made around you.'
  'start-label.txt' = '01 / GET STARTED'
  'start-title.txt' = 'Make space for your goals'
  'start-body.txt' = 'Choose Create my vision board.'
  'discover-label.txt' = '02 / DISCOVER'
  'discover-title.txt' = 'Start with a few questions'
  'discover-body.txt' = 'Tell the site what matters to you.'
  'create-label.txt' = '03 / CREATE'
  'create-title.txt' = 'Shape your board'
  'create-body.txt' = 'Add affirmations and small next steps.'
  'outro-title.txt' = @('Your next chapter','starts here.') -join [Environment]::NewLine
  'outro-body.txt' = 'AI helps turn your goals into a personal board.'
  'cta.txt' = 'Create your vision board'
}
foreach ($entry in $copy.GetEnumerator()) {
  [System.IO.File]::WriteAllText((Join-Path $copyDir $entry.Key), $entry.Value, $utf8)
}

$filterGraph = @'
[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,zoompan=z='min(1+0.00035*on,1.045)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,drawbox=x=54:y=70:w=972:h=665:color=0xF8F4EE@0.86:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/brand.txt':fontcolor=0x766384:fontsize=27:x=96:y=112:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/georgiab.ttf':textfile='media/copy/intro-title.txt':fontcolor=0x403A35:fontsize=76:x=90:y=210:line_spacing=18:expansion=none,drawbox=x=94:y=440:w=190:h=5:color=0x9A80A3@0.95:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/intro-body.txt':fontcolor=0x514941:fontsize=35:x=96:y=520:expansion=none,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v0];
[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,zoompan=z='min(1+0.0003*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,boxblur=18:8,eq=brightness=-0.2:saturation=0.78,drawbox=x=0:y=0:w=1080:h=1920:color=0x211B24@0.54:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/start-label.txt':fontcolor=0xE5D7EA:fontsize=23:x=92:y=64:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/georgiab.ttf':text='01 / Start with a vision':fontcolor=0xFFFFFF:fontsize=45:x=90:y=106:shadowcolor=0x18131C@0.55:shadowx=1:shadowy=2:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/start-body.txt':fontcolor=0xF8F3EE:fontsize=27:x=92:y=176:expansion=none,drawbox=x=144:y=258:w=792:h=1365:color=0x28222E@0.98:t=fill[frame1];
[2:v]scale=752:1325:force_original_aspect_ratio=increase,crop=752:1325,setsar=1[screen1];
[frame1][screen1]overlay=x=164:y=278,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v1];
[3:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,zoompan=z='min(1+0.0003*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,boxblur=18:8,eq=brightness=-0.2:saturation=0.78,drawbox=x=0:y=0:w=1080:h=1920:color=0x211B24@0.54:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/discover-label.txt':fontcolor=0xE5D7EA:fontsize=23:x=92:y=64:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/georgiab.ttf':textfile='media/copy/discover-title.txt':fontcolor=0xFFFFFF:fontsize=45:x=90:y=106:shadowcolor=0x18131C@0.55:shadowx=1:shadowy=2:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/discover-body.txt':fontcolor=0xF8F3EE:fontsize=27:x=92:y=176:expansion=none,drawbox=x=144:y=258:w=792:h=1365:color=0x28222E@0.98:t=fill[frame2];
[4:v]scale=752:1325:force_original_aspect_ratio=increase,crop=752:1325,setsar=1[screen2];
[frame2][screen2]overlay=x=164:y=278,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v2];
[5:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,zoompan=z='min(1+0.0003*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,boxblur=18:8,eq=brightness=-0.2:saturation=0.78,drawbox=x=0:y=0:w=1080:h=1920:color=0x211B24@0.54:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/create-label.txt':fontcolor=0xE5D7EA:fontsize=23:x=92:y=64:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/georgiab.ttf':textfile='media/copy/create-title.txt':fontcolor=0xFFFFFF:fontsize=45:x=90:y=106:shadowcolor=0x18131C@0.55:shadowx=1:shadowy=2:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/create-body.txt':fontcolor=0xF8F3EE:fontsize=27:x=92:y=176:expansion=none,drawbox=x=144:y=258:w=792:h=1365:color=0x28222E@0.98:t=fill[frame3];
[6:v]scale=752:1325:force_original_aspect_ratio=increase,crop=752:1325,setsar=1[screen3];
[frame3][screen3]overlay=x=164:y=278,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v3];
[7:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,zoompan=z='min(1+0.00035*on,1.045)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,drawbox=x=54:y=70:w=972:h=700:color=0xF8F4EE@0.88:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/brand.txt':fontcolor=0x766384:fontsize=27:x=96:y=112:expansion=none,drawtext=fontfile='C\:/Windows/Fonts/georgiab.ttf':textfile='media/copy/outro-title.txt':fontcolor=0x403A35:fontsize=76:x=90:y=200:line_spacing=18:expansion=none,drawbox=x=94:y=435:w=190:h=5:color=0x9A80A3@0.95:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/outro-body.txt':fontcolor=0x514941:fontsize=32:x=96:y=510:expansion=none,drawbox=x=92:y=590:w=600:h=90:color=0x806C8D@0.98:t=fill,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':textfile='media/copy/cta.txt':fontcolor=0xFFFFFF:fontsize=30:x=126:y=615:expansion=none,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v4];
[v0][v1]xfade=transition=fade:duration=0.25:offset=3.95[v01];
[v01][v2]xfade=transition=fade:duration=0.25:offset=7.90[v012];
[v012][v3]xfade=transition=fade:duration=0.25:offset=11.85[v0123];
[v0123][v4]xfade=transition=fade:duration=0.25:offset=15.80[vout];
[8:a]afade=t=in:st=0:d=1,afade=t=out:st=18:d=2,volume=2.2[aout]
'@
[System.IO.File]::WriteAllText($filterPath, $filterGraph, $utf8)

$inputs = @($photo, $photo, $homeImage, $photo, $create, $photo, $questionnaire, $photo)
$ffmpegArgs = @('-hide_banner', '-y')
foreach ($sourceImage in $inputs) {
  $ffmpegArgs += @('-loop', '1', '-framerate', '30', '-t', '4.2', '-i', $sourceImage)
}
$audio = 'aevalsrc=0.012*(sin(2*PI*130.81*t)+0.7*sin(2*PI*164.81*t)+0.55*sin(2*PI*196*t)+0.35*sin(2*PI*261.63*t))*(0.65+0.35*sin(2*PI*0.12*t)):s=48000:d=20'
$ffmpegArgs += @('-f', 'lavfi', '-i', $audio, '-filter_complex', $filterGraph, '-map', '[vout]', '-map', '[aout]', '-t', '20', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', $output)
& $ffmpeg @ffmpegArgs
if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed with exit code $LASTEXITCODE" }
Get-Item -LiteralPath $output | Select-Object FullName,Length | Format-List
