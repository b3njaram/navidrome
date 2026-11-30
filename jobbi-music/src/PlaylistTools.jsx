import {useLanguage} from './i18n.jsx';
import React,{useState} from 'react';
import {Heart,UsersRound,Globe2,Lock,Search,ImagePlus,LoaderCircle} from 'lucide-react';

/** Native Navidrome playlist tools. Collaboration creates a separate social
 * copy because Subsonic playlist edits are restricted to the owner. */
export default function PlaylistTools({
  detail,playlistId,isPlaylist,api,onUpdate,onSocial,onFavoriteAll,
  onArtwork,onError,search,onSearch,viewer,disabled=false
}){
  const {trUi}=useLanguage();
  const [busy,setBusy]=useState('');
  const work=async(label,fn)=>{
    setBusy(label);
    try{await fn()}catch(e){onError(e.message||'Operation failed')}finally{setBusy('')}
  };
  const visibility=detail?.public===true||detail?.public==='true';
  const owner=String(detail?.owner||'').trim();
  const canEdit=!owner || owner.toLowerCase()===String(viewer||'').toLowerCase();
  return <div className="playlist-tools">
    {isPlaylist&&<>
      <div className="playlist-tools-row">
        <button type="button" className="playlist-tool-button" disabled={!!busy||disabled} onClick={()=>work('share',async()=>{
          const out=await api('/api/social/playlists/import',{method:'POST',body:JSON.stringify({navidromePlaylistId:playlistId,visibility:'private'})});
          onSocial(out.id);
        })}>{busy==='share'?<LoaderCircle size={16}/>:<UsersRound size={16}/>} {trUi("Invite collaborators")}</button>
        <button type="button" role="switch" aria-checked={visibility}
          aria-label={trUi(visibility?'Public · Make private':'Private · Make public')}
          title={trUi(canEdit?'Change playlist visibility':'Only the playlist owner can change visibility')}
          className="playlist-tool-button playlist-visibility-switch"
          disabled={!!busy||disabled||!canEdit}
          onClick={()=>work('privacy',async()=>{
            const desired=!visibility;
            const out=await api('/api/playlists/'+encodeURIComponent(playlistId),{
              method:'PATCH',body:JSON.stringify({public:desired})
            });
            if(!out?.playlist||out.playlist.public!==desired)
              throw new Error('The music server did not confirm the visibility change.');
            onUpdate(out.playlist);
          })}>
          {visibility?<Globe2 size={16}/>:<Lock size={16}/>}
          <span>{trUi(visibility?'Public':'Private')}</span>
          <span className={'playlist-switch-track'+(visibility?' is-on':'')} aria-hidden="true"><span/></span>
        </button>
        <button type="button" className="playlist-tool-button" disabled={!!busy||disabled||!(detail?.entry||[]).length} onClick={()=>work('all',onFavoriteAll)}>{busy==='all'?<LoaderCircle size={16}/>:<Heart size={16}/>} {trUi("Heart all songs")}</button>
      </div>
      {!canEdit&&<p className="playlist-tools-note">Only the playlist owner ({owner}) can change visibility.</p>}
      <p className="playlist-tools-note">{trUi("Invitations open a collaborative Jobbi Music copy. Changes in that copy do not change your original Navidrome playlist.")}</p>
      <label className="playlist-find"><Search size={17}/><input aria-label={trUi("Find a song in this playlist")} type="search" placeholder={trUi("Find a song within this playlist…")} value={search} onChange={e=>onSearch(e.target.value)}/>{search&&<button type="button" onClick={()=>onSearch('')}>{trUi("Clear")}</button>}</label>
    </>}
    <label className="playlist-tool-button artwork-upload"><ImagePlus size={16}/> {trUi(isPlaylist?'Upload playlist picture':'Upload album picture')}
      <input type="file" accept="image/*,.heic,.heif" disabled={!!busy} onChange={e=>{
        const file=e.currentTarget.files?.[0];
        if(!file)return;
        work('art',()=>onArtwork(file)).finally(()=>{e.target.value=''});
      }}/>
    </label>
  </div>;
}
