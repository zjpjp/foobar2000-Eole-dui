let my_utils = {}

biography_root = fb.ProfilePath+"Eole\\Biography";
biography_assets = biography_root+"\\assets\\";
biography_scripts = biography_root+"\\scripts\\";

my_utils.getAsset = assetFile => utils.ReadTextFile(biography_assets+`${assetFile}`);
my_utils.getImageAsset = assetFile => gdi.Image(biography_assets+`/images/${assetFile}`);
my_utils.getFlagAsset = assetFile => gdi.Image(biography_assets+`/images/flags/${assetFile}`); 
my_utils.getScriptPath = biography_scripts;

my_utils.packageInfo = {};
my_utils.packageInfo.Directories = {};
my_utils.packageInfo.Directories.Assets = biography_assets;
my_utils.packageInfo.Directories.Scripts = biography_scripts;
my_utils.packageInfo.Directories.Storage = ProfilePath+"yttm";
my_utils.packagePath = biography_root;
