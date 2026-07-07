# REG-004 Golden Output

## failed layer classification

primary_failed_layer: photographic_realism_qc  
secondary_failed_layer: lighting_motivation  
retake verdict: retake_one_variable

## lighting_source_map

- 树裂暗红光：来自寄魂树裂缝内部，只能打到树皮、刃口和近侧脸部局部。
- 地面冷火：低位冷色反射，控制下颌和湿石边缘。
- 湿石反射：弱反弹，不产生独立轮廓圈。
- 负补光：压住无来源的面部高光。

## highlight classification

脸部异常高光不是剧情湿润，也不是雨水或泪光；它缺少反射来源，属于需要压低的曝光/材质问题。背后亮圈没有可见来源，不能保留为风格。

## photographic_realism_qc

保留神话题材的暗红裂光和冷火反射，但所有亮部必须能被 source map 解释。皮肤要有真实纹理、暗部层次和局部汗湿边界，不能整脸发亮。

## one_variable_repair

target_layer: qc  
variable_name: motivated_highlight_control  
old_value: 面部和背后有来源不清的高光。  
new_value: 只允许树裂光、冷火和湿石反射造成局部亮部，其余高光用负补光压住。

## prompt_delta

加入：树裂暗红光只局部照亮刃口和近侧脸；地面冷火低位反射；湿石只产生弱反弹；脸部保持自然 matte texture；背后不出现无来源亮圈。

negative_prompt: no unexplained rim aura, no cosmetic face shine, no plastic skin texture, no source-less back light, no over-polished AI face.
