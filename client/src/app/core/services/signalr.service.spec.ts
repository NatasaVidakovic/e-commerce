import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { SignalrService } from './signalr.service';

describe('SignalR request verification', () => {
  afterEach(() => { document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/'; });
  it('sends the verification token on the authenticated negotiation request', () => {
    document.cookie = 'XSRF-TOKEN=local-qa-token; path=/';
    spyOn(HubConnection.prototype, 'start').and.returnValue(Promise.resolve());
    const withUrl = spyOn(HubConnectionBuilder.prototype, 'withUrl').and.callThrough();
    new SignalrService().createHubConnection();
    expect(withUrl).toHaveBeenCalledWith(jasmine.any(String), jasmine.objectContaining({
      withCredentials: true, headers: {'X-XSRF-TOKEN': 'local-qa-token'},
    }));
  });
});
