// Numbers copied from the paper: PAIReD results (main paper Tab. 1) and long-range distances (supplementary).
window.RESULTS = {
 paired: { cols: ['R1','R5','R10','mAP','mINP'], rows: [
  // group, method, venue, backbone, values
  ['Zero-shot','CLIP',"ICML'21",'ViT-L/14',[21.7,37.7,42.5,17.3,8.3]],
  ['Zero-shot','SigLIP2',"arXiv'25",'ViT-B/16',[29.2,46.2,49.1,26.3,14.5]],
  ['Zero-shot','DINOv2',"TMLR'24",'ViT-B/14',[17.0,32.1,38.7,17.6,9.6]],
  ['Zero-shot','SapiensID 12M',"CVPR'25",'ViT-B/14',[13.2,22.6,31.1,10.4,4.4]],
  ['Image','TransReID',"ICCV'21",'ViT-B/16',[30.2,48.1,52.8,29.0,18.4]],
  ['Image','CLIP-ReID',"AAAI'23",'CLIP ViT-B/16',[34.9,44.3,53.8,30.3,21.4]],
  ['Image','CLIP-ReID',"AAAI'23",'SigLIP2-B/16',[36.8,49.1,54.7,33.2,22.1]],
  ['Image','ReNorm',"ECCV'24",'ResNet-50',[20.8,36.8,40.6,15.9,9.4]],
  ['Image','BAU',"NeurIPS'24",'ResNet-50',[16.0,31.1,37.7,14.8,7.2]],
  ['Image','CLIP-FGDI',"TIFS'25",'CLIP ViT-B/16',[23.6,42.5,48.1,18.5,15.7]],
  ['Image','VICP',"ICCV'25",'DINOv2 ViT-S',[13.2,27.4,43.4,15.3,10.5]],
  ['Image','ADSR',"ACM MM'25",'ResNet-50',[19.8,34.9,36.8,18.2,8.7]],
  ['Image','MGOR',"CVPR'26",'ViT-B/16',[32.1,49.1,51.9,30.6,19.9]],
  ['Image','MGOR',"CVPR'26",'SigLIP2-B/16',[20.8,35.8,43.4,19.9,12.2]],
  ['Video','TF-CLIP',"AAAI'24",'CLIP ViT-B/16',[29.2,45.3,49.1,27.4,16.6]],
  ['Video','VSLA-CLIP',"ECCV'24",'CLIP ViT-B/16',[29.2,47.2,50.9,29.4,18.7]],
  ['Video','CLIMB-ReID',"AAAI'25",'CLIP ViT-B/16',[27.4,43.4,50.9,27.9,17.6]],
  ['Video','HAMoBE',"ICCV'25",'CLIP ViT-L/14',[36.8,50.0,52.8,30.9,19.6]],
  ['Video','HAMoBE',"ICCV'25",'SigLIP2-B/16',[36.8,48.1,54.7,31.7,19.4]],
  ['Video','CSIP-ReID',"AAAI'26",'CLIP & SGT',[33.0,45.3,50.0,29.2,17.7]],
  ['Video','CSIP-ReID',"AAAI'26",'SigLIP2-B/16',[36.8,49.1,54.7,31.7,20.9]],
  ['Ours','HyperReID','','CLIP ViT-L/14',[36.8,50.9,57.5,33.4,22.7]],
  ['Ours','HyperReID','','SigLIP2-B/16',[42.5,50.8,57.5,37.0,24.6]]]},
 ranges: [['500 m',119],['600 m',31],['720 m',50],['750 m',4],['800 m',24],['1000 m',32]]
};
