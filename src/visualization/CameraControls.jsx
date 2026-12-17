export default function CameraControls({ overview, changeFollow, follow }) {
  return (
    <div className="lab3d-hud">
      <button type="button" onClick={overview}>전체 보기</button>
      {changeFollow && (
        <label><input type="checkbox" checked={follow} onChange={event => changeFollow(event.target.checked)} /> 카메라 따라가기</label>
      )}
    </div>
  );
}
