class PeerService {
  constructor() {
    this.pendingCandidates = [];
    this.createPeer();
  }

  createPeer() {
    this.peer = new RTCPeerConnection({
      iceServers: [
        {
          urls: [
            "stun:stun.l.google.com:19302"
          ]
        },
        {
          urls: "turn:openrelay.metered.ca:80",
          username: "openrelayproject",
          credential: "openrelayproject"
        }
      ]
    });


    /* ---------- Debugging ---------- */

    this.peer.onconnectionstatechange = () => {
      console.log(
        "Connection:",
        this.peer.connectionState
      );
    };

    this.peer.oniceconnectionstatechange = () => {
      console.log(
        "ICE:",
        this.peer.iceConnectionState
      );
    };

    this.peer.onsignalingstatechange = () => {
      console.log(
        "Signal:",
        this.peer.signalingState
      );
    };

    this.peer.onnegotiationneeded = () => {
      console.log(
        "Renegotiation needed"
      );
    };
  }



  /* ---------- OFFER ---------- */

  async getOffer() {
    try {

      if (!this.peer) return null;

      const offer =
        await this.peer.createOffer({
          offerToReceiveAudio:true,
          offerToReceiveVideo:true
        });

      await this.peer.setLocalDescription(
        offer
      );

      return offer;

    } catch (err) {

      console.error(
        "Offer Error:",
        err
      );

      return null;
    }
  }



  /* ---------- ANSWER ---------- */

  async getAnswer(offer) {
    try {

      if (!this.peer) return null;

      await this.peer.setRemoteDescription(
        new RTCSessionDescription(
          offer
        )
      );

      await this.flushPendingCandidates();

      const answer =
        await this.peer.createAnswer();

      await this.peer.setLocalDescription(
        answer
      );

      return answer;

    } catch (err) {

      console.error(
        "Answer Error:",
        err
      );

      return null;
    }
  }



  /* ---------- ACCEPT REMOTE ANSWER ---------- */

  async setRemoteAnswer(answer) {

    try {

      if (!this.peer) return;

      await this.peer.setRemoteDescription(
        new RTCSessionDescription(
          answer
        )
      );

      await this.flushPendingCandidates();

    } catch (err) {

      console.error(
        "Remote Answer Error:",
        err
      );
    }
  }



  /* ---------- ICE ---------- */

  async addIceCandidate(candidate) {

    try {

      if (
        !candidate ||
        !this.peer
      ) return;


      const ice =
        new RTCIceCandidate(
          candidate
        );


      if (
        !this.peer.remoteDescription ||
        !this.peer.remoteDescription.type
      ) {

        console.log(
          "Queueing ICE"
        );

        this.pendingCandidates.push(
          ice
        );

        return;
      }


      await this.peer.addIceCandidate(
        ice
      );

    } catch (err) {

      console.error(
        "ICE Error:",
        err
      );
    }
  }



  async flushPendingCandidates() {

    try {

      while (
        this.pendingCandidates.length
      ) {

        const candidate =
          this.pendingCandidates.shift();

        await this.peer.addIceCandidate(
          candidate
        );
      }

    } catch (err) {

      console.error(
        "Flush ICE Error:",
        err
      );
    }
  }



  /* ---------- TRACKS ---------- */

  addTrack(track,stream){

    if(!this.peer) return;

    const sender=
      this.peer
      .getSenders()
      .find(
       s =>
       s.track &&
       s.track.kind===track.kind
      );


    if(sender){

      sender.replaceTrack(
        track
      );

    }else{

      this.peer.addTrack(
        track,
        stream
      );
    }

  }



  /* ---------- OPTIONAL HELPERS ---------- */

  getPeer(){
    return this.peer;
  }


  getConnectionState(){
    return this.peer?.connectionState;
  }


  getIceState(){
    return this.peer?.iceConnectionState;
  }



  /* ---------- CLOSE ---------- */

  close(){

    try{

      if(this.peer){

        this.peer.ontrack=null;
        this.peer.onicecandidate=null;
        this.peer.onnegotiationneeded=null;

        this.peer
         .getSenders()
         .forEach(sender=>{
            try{
              sender.track?.stop();
            }catch(e){}
         });

        this.peer.close();
      }

    }catch(err){

      console.error(
        "Close Error:",
        err
      );
    }


    this.pendingCandidates=[];

    this.createPeer();
  }

}

export default new PeerService();